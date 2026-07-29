import { TypedEventBus } from '../assets/app/scripts/core/events/TypedEventBus';
import { defineFeatureInstaller } from '../assets/app/scripts/core/feature/FeatureInstaller';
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
    calculateExpandedViewport,
    calculateSafeArea,
    chooseScreenFitPolicy,
} from '../assets/app/scripts/core/screen/ScreenLayout';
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
import {
    normalizeUIOrder,
    UIOrder,
} from '../assets/app/scripts/core/ui/UIContracts';
import { LoginPresenter } from '../assets/app/scripts/features/login/LoginPresenter';
import type { LoginViewPort } from '../assets/app/scripts/features/login/LoginPresenter';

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

function testFeatureInstaller(): void {
    let installedValue = 0;
    const installer = defineFeatureInstaller<{ value: number }>({
        id: 'feature/test',
        install: (context) => {
            installedValue = context.value;
        },
    });
    installer.install({ value: 7 });
    assert(installedValue === 7, 'feature installer receives composition context');
    assert(Object.isFrozen(installer), 'feature installer definition is immutable');

    let rejectedEmptyId = false;
    try {
        defineFeatureInstaller({
            id: ' ',
            install: () => undefined,
        });
    } catch {
        rejectedEmptyId = true;
    }
    assert(rejectedEmptyId, 'feature installer rejects an empty id');
}

function testScreenLayout(): void {
    const standard = calculateExpandedViewport(720, 1280, 720, 1280);
    assert(standard.width === 720, 'standard viewport keeps design width');
    assert(standard.height === 1280, 'standard viewport keeps design height');

    const tall = calculateExpandedViewport(720, 1280, 1080, 2400);
    assert(tall.width === 720, 'tall screens use fixed-width');
    assert(tall.height === 1600, 'tall screens expose extra logical height');

    const tablet = calculateExpandedViewport(720, 1280, 2048, 2732);
    assert(
        chooseScreenFitPolicy(720, 1280, 2048, 2732) === 'fixed-height',
        'wide tablets use fixed-height',
    );
    assert(
        Math.abs(tablet.width - 959.53) < 0.01,
        'wide tablets expose extra logical width',
    );
    assert(tablet.height === 1280, 'wide tablets keep the design height');

    const safe = calculateSafeArea(720, 1280, {
        x: 20,
        y: 34,
        width: 680,
        height: 1200,
    });
    assert(safe.safeInsets.top === 46, 'safe area calculates top inset');
    assert(safe.safeInsets.right === 20, 'safe area calculates right inset');
    assert(safe.safeInsets.bottom === 34, 'safe area calculates bottom inset');
    assert(safe.safeAreaTopLeft.y === 46, 'safe area converts to FairyGUI origin');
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

function testUIOrdering(): void {
    assert(
        normalizeUIOrder() === UIOrder.Default,
        'UI order defaults to the shared default bucket',
    );
    assert(
        normalizeUIOrder(UIOrder.Foreground) > normalizeUIOrder(UIOrder.Background),
        'larger local UI order renders in front',
    );

    let rejectedFraction = false;
    try {
        normalizeUIOrder(1.5);
    } catch {
        rejectedFraction = true;
    }
    assert(rejectedFraction, 'UI order rejects non-integer values');

    let rejectedRange = false;
    try {
        normalizeUIOrder(10_001);
    } catch {
        rejectedRange = true;
    }
    assert(rejectedRange, 'UI order rejects values outside the supported range');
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

class MockLoginView implements LoginViewPort {
    public readonly busyStates: boolean[] = [];
    public startGame?: () => void;
    private _disposed = false;

    public get disposed(): boolean {
        return this._disposed;
    }

    public setStartGameHandler(handler: () => void): void {
        this.startGame = handler;
    }

    public setBusy(busy: boolean): void {
        this.busyStates.push(busy);
    }

    public dispose(): void {
        this._disposed = true;
        this.startGame = undefined;
    }
}

async function testLoginPresenter(): Promise<void> {
    let attempts = 0;
    let rejectStart!: (error: unknown) => void;
    const start = new Promise<void>((_resolve, reject) => {
        rejectStart = reject;
    });
    const presenter = new LoginPresenter(
        {
            execute: () => {
                attempts += 1;
                return start;
            },
        },
        new Logger([]),
    );
    const view = new MockLoginView();
    presenter.attach(view);
    view.startGame?.();
    view.startGame?.();

    assert(attempts === 1, 'login presenter prevents duplicate start requests');
    assert(
        view.busyStates.join(',') === 'false,true',
        'login presenter enters busy state before executing use case',
    );

    rejectStart(new Error('expected test failure'));
    await Promise.resolve();
    assert(
        view.busyStates.join(',') === 'false,true,false',
        'login presenter restores idle state after a failed use case',
    );
    presenter.dispose();
    assert(view.disposed, 'login presenter disposes its view port');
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
    testFeatureInstaller();
    testScreenLayout();
    testTimeDomains();
    testUIOrdering();
    await testSaveRecovery();
    testObjectPool();
    await testLoginPresenter();
    await testNetworkAndPerformance();
    console.log('Core architecture tests passed.');
}

run().catch((error: unknown) => {
    throw error;
});
