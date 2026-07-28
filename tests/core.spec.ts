import { TypedEventBus } from '../assets/app/scripts/core/events/TypedEventBus';
import { LifetimeScope } from '../assets/app/scripts/core/lifecycle/LifetimeScope';
import { Logger } from '../assets/app/scripts/core/logging/Logger';
import {
    HttpTransport,
    NetworkService,
    RawHttpRequest,
    RawHttpResponse,
} from '../assets/app/scripts/core/network/NetworkService';
import { PerformanceMonitor } from '../assets/app/scripts/core/performance/PerformanceMonitor';
import {
    PoolDefinition,
    PoolService,
} from '../assets/app/scripts/core/pool/PoolService';
import {
    SaveService,
    SaveSlot,
    StorageAdapter,
} from '../assets/app/scripts/core/save/SaveService';
import { TimeDomain, TimeService } from '../assets/app/scripts/core/time/TimeService';

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

function testLifetimeScope(): void {
    const order: number[] = [];
    const scope = new LifetimeScope('test');
    scope.defer(() => order.push(1));
    const child = scope.createChild('child');
    child.defer(() => order.push(2));
    scope.defer(() => order.push(3));

    scope.dispose();
    assert(order.join(',') === '3,2,1', 'scopes dispose in reverse ownership order');
    scope.dispose();
    assert(order.length === 3, 'scope disposal is idempotent');
}

function testScopedEvents(): void {
    interface Events {
        ping: number;
    }

    const scope = new LifetimeScope('events');
    const bus = new TypedEventBus<Events>();
    let total = 0;
    bus.on('ping', (value) => {
        total += value;
    }, scope);

    bus.emit('ping', 2);
    scope.dispose();
    bus.emit('ping', 2);
    assert(total === 2, 'scope removes event subscription');
    bus.dispose();
}

function testTimeDomains(): void {
    const scope = new LifetimeScope('time');
    const time = new TimeService();
    let fired = 0;
    time.delay(TimeDomain.Game, 0.1, () => {
        fired += 1;
    }, scope);

    time.update(0.05);
    assert(fired === 0, 'timer waits for its duration');
    time.setPaused(TimeDomain.Game, true);
    time.update(0.1);
    assert(fired === 0, 'paused game clock does not advance timers');
    time.setPaused(TimeDomain.Game, false);
    time.update(0.05);
    assert(fired === 1, 'timer fires after resumed clock reaches deadline');

    scope.dispose();
    time.dispose();
}

class MemoryStorage implements StorageAdapter {
    public readonly values = new Map<string, string>();

    public get(key: string): string | null {
        return this.values.get(key) ?? null;
    }

    public set(key: string, value: string): void {
        this.values.set(key, value);
    }

    public remove(key: string): void {
        this.values.delete(key);
    }
}

interface TestSave {
    coins: number;
}

const TEST_SAVE: SaveSlot<TestSave> = {
    id: 'profile',
    version: 1,
    createDefault: () => ({ coins: 10 }),
    validate: (value) => {
        const record = value as Partial<TestSave>;
        if (typeof record?.coins !== 'number') {
            throw new Error('Invalid test save.');
        }
        return { coins: record.coins };
    },
};

async function testSaveRecovery(): Promise<void> {
    const storage = new MemoryStorage();
    const save = new SaveService(storage, 'test');
    save.register(TEST_SAVE);
    await save.save(TEST_SAVE, { coins: 20 });
    await save.save(TEST_SAVE, { coins: 30 });
    storage.set('test:profile:main', 'corrupted');

    const recovered = new SaveService(storage, 'test');
    recovered.register(TEST_SAVE);
    assert(recovered.load(TEST_SAVE).coins === 20, 'save falls back to valid backup');
    recovered.dispose();
    save.dispose();
}

function testObjectPool(): void {
    interface Item {
        value: number;
    }
    const definition: PoolDefinition<Item> = {
        id: 'items',
        create: () => ({ value: 1 }),
        reset: (item) => {
            item.value = 0;
        },
    };
    const pool = new PoolService();
    pool.register(definition);
    const scope = new LifetimeScope('pool');
    const first = pool.acquire(definition, scope);
    first.value.value = 9;
    scope.dispose();
    assert(pool.stats()[0].idle === 1, 'scope returns object to pool');

    const secondScope = new LifetimeScope('pool-2');
    const second = pool.acquire(definition, secondScope);
    assert(second.value.value === 0, 'pooled object is reset before reuse');
    secondScope.dispose();
    pool.dispose();
}

class MockTransport implements HttpTransport {
    public lastRequest?: RawHttpRequest;

    public async send(
        request: RawHttpRequest,
        _signal: AbortSignal,
    ): Promise<RawHttpResponse> {
        this.lastRequest = request;
        return {
            status: 200,
            headers: { 'content-type': 'application/json' },
            body: '{"ok":true}',
        };
    }
}

async function testNetworkAndPerformance(): Promise<void> {
    const time = new TimeService();
    const transport = new MockTransport();
    const logger = new Logger([]);
    const network = new NetworkService('https://example.test', transport, time, logger);
    const scope = new LifetimeScope('network');
    const response = await network.request<{ ok: boolean }>({
        method: 'GET',
        path: '/health',
    }, scope);
    assert(response.ok, 'network decodes JSON response');
    assert(
        transport.lastRequest?.url === 'https://example.test/health',
        'network resolves base URL',
    );

    const monitor = new PerformanceMonitor(logger);
    monitor.update(1 / 60);
    monitor.update(1 / 30);
    assert(monitor.snapshot().fps > 0, 'performance monitor produces FPS');
    monitor.dispose();
    scope.dispose();
    network.dispose();
    time.dispose();
    logger.dispose();
}

async function run(): Promise<void> {
    testLifetimeScope();
    testScopedEvents();
    testTimeDomains();
    await testSaveRecovery();
    testObjectPool();
    await testNetworkAndPerformance();
    console.log('Core architecture tests passed.');
}

run().catch((error: unknown) => {
    throw error;
});
