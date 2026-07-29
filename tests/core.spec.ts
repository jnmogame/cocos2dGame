import { CancellationSource } from '../assets/app/scripts/core/async/Cancellation';
import { TypedEventBus } from '../assets/app/scripts/core/events/TypedEventBus';
import {
    defineFeatureInstaller,
    FeatureInstallationError,
    installFeatureSet,
} from '../assets/app/scripts/core/feature/FeatureInstaller';
import { LifetimeScope } from '../assets/app/scripts/core/lifecycle/LifetimeScope';
import {
    LogEntry,
    Logger,
    LogSink,
} from '../assets/app/scripts/core/logging/Logger';
import {
    HttpTransport,
    NetworkCancelledError,
    NetworkService,
    NetworkTimeoutError,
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
    SaveRecoveryError,
    SaveSlot,
    StorageAdapter,
} from '../assets/app/scripts/core/save/SaveService';
import { TimeDomain, TimeService } from '../assets/app/scripts/core/time/TimeService';
import {
    normalizeUIOrder,
    UIOrder,
} from '../assets/app/scripts/core/ui/UIContracts';
import {
    bindFairyOnce,
} from '../assets/app/scripts/presentation/fairy/FairyScreen';

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

async function expectReject(
    operation: Promise<unknown>,
    predicate: (error: unknown) => boolean,
    message: string,
): Promise<void> {
    try {
        await operation;
    } catch (error: unknown) {
        assert(predicate(error), message);
        return;
    }
    throw new Error(`Assertion failed: ${message}`);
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

    const delivered: number[] = [];
    const isolated = new TypedEventBus<Events>(() => undefined);
    isolated.on('ping', () => {
        throw new Error('expected listener failure');
    });
    isolated.on('ping', (value) => delivered.push(value));
    isolated.emit('ping', 3);
    assert(
        delivered.join(',') === '3',
        'one failing event listener does not block remaining listeners',
    );
    isolated.dispose();
}

function testCancellationIsolation(): void {
    const source = new CancellationSource();
    let completedCallbacks = 0;
    source.onCancelled(() => {
        throw undefined;
    });
    source.onCancelled(() => {
        completedCallbacks += 1;
    });
    let cancellationThrew = false;
    try {
        source.cancel();
    } catch {
        cancellationThrew = true;
    }
    assert(cancellationThrew, 'cancellation reports its first callback failure');
    assert(
        completedCallbacks === 1,
        'cancellation invokes every callback even when one throws',
    );
}

async function testFeatureInstaller(): Promise<void> {
    let installedValue = 0;
    const installer = defineFeatureInstaller<{ value: number }>({
        id: 'feature/test',
        install: (context) => {
            installedValue = context.value;
        },
    });
    const installerScope = new LifetimeScope('installer-test');
    installer.install({ value: 7 }, installerScope);
    installerScope.dispose();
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

    const rollback: string[] = [];
    const save = new SaveService(new MemoryStorage(), 'feature-test');
    const parent = new LifetimeScope('feature-parent');
    const first = defineFeatureInstaller<{ save: SaveService }>({
        id: 'feature/first',
        install: (context, scope) => {
            context.save.register(TEST_SAVE, scope);
            scope.defer(() => rollback.push('first'));
        },
    });
    const second = defineFeatureInstaller<{ save: SaveService }>({
        id: 'feature/second',
        install: (_context, scope) => {
            scope.defer(() => rollback.push('second'));
            throw new Error('expected install failure');
        },
    });
    await expectReject(
        installFeatureSet([first, second], { save }, parent),
        (error) => (
            error instanceof FeatureInstallationError
            && error.featureId === 'feature/second'
        ),
        'feature installation identifies the failing feature',
    );
    assert(
        rollback.join(',') === 'second,first',
        'failed feature installation rolls back in reverse order',
    );
    const retryRegistration = save.register(TEST_SAVE);
    retryRegistration.dispose();
    parent.dispose();
    save.dispose();
}

function testFairyBinderGuard(): void {
    let bindings = 0;
    const bind = bindFairyOnce(() => {
        bindings += 1;
    });
    bind();
    bind();
    assert(bindings === 1, 'FairyGUI Binder is registered only once');

    let attempts = 0;
    const retry = bindFairyOnce(() => {
        attempts += 1;
        if (attempts === 1) {
            throw new Error('expected Binder failure');
        }
    });
    try {
        retry();
    } catch {
        // A failed registration must remain retryable.
    }
    retry();
    assert(attempts === 2, 'failed FairyGUI Binder registration can retry');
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

    const strictSlot: SaveSlot<TestSave> = {
        ...TEST_SAVE,
        validate: (value) => {
            const result = TEST_SAVE.validate(value);
            if (result.coins > 20) {
                throw new Error('Latest save is semantically invalid.');
            }
            return result;
        },
    };
    const semanticRecovery = new SaveService(storage, 'test');
    semanticRecovery.register(strictSlot);
    assert(
        semanticRecovery.load(strictSlot).coins === 20,
        'save recovery tries older valid candidates after schema validation failure',
    );
    semanticRecovery.dispose();

    const corruptStorage = new MemoryStorage();
    const corruptWriter = new SaveService(corruptStorage, 'corrupt');
    corruptWriter.register(TEST_SAVE);
    await corruptWriter.save(TEST_SAVE, { coins: 99 });
    corruptStorage.set('corrupt:profile:main', '{bad-json');
    const corruptReader = new SaveService(corruptStorage, 'corrupt');
    corruptReader.register(TEST_SAVE);
    let corruptionReported = false;
    try {
        corruptReader.load(TEST_SAVE);
    } catch (error: unknown) {
        corruptionReported = error instanceof SaveRecoveryError;
    }
    assert(
        corruptionReported,
        'fully corrupted save data is reported instead of silently reset',
    );
    corruptReader.dispose();
    corruptWriter.dispose();

    const concurrentStorage = new MemoryStorage();
    const concurrent = new SaveService(concurrentStorage, 'concurrent');
    concurrent.register(TEST_SAVE);
    await Promise.all(Array.from({ length: 20 }, () => (
        concurrent.update(TEST_SAVE, (draft) => {
            draft.coins += 1;
        })
    )));
    assert(
        concurrent.get(TEST_SAVE).coins === 30,
        'concurrent save updates are serialized without lost writes',
    );
    const queuedSave = concurrent.save(TEST_SAVE, { coins: 500 });
    const queuedReset = concurrent.reset(TEST_SAVE);
    await Promise.all([queuedSave, queuedReset]);
    assert(
        concurrent.get(TEST_SAVE).coins === 10,
        'save reset is ordered with pending writes',
    );
    concurrent.dispose();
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

class SequenceTransport implements HttpTransport {
    public calls = 0;

    public constructor(
        private readonly responses: readonly RawHttpResponse[],
    ) {}

    public async send(): Promise<RawHttpResponse> {
        const response = this.responses[
            Math.min(this.calls, this.responses.length - 1)
        ];
        this.calls += 1;
        return response;
    }
}

class HangingTransport implements HttpTransport {
    public async send(): Promise<RawHttpResponse> {
        return new Promise<RawHttpResponse>(() => undefined);
    }
}

class CollectingSink implements LogSink {
    public readonly entries: LogEntry[] = [];

    public write(entry: LogEntry): void {
        this.entries.push(entry);
    }
}

async function testNetworkAndPerformance(): Promise<void> {
    const transport = new MockTransport();
    const logger = new Logger([]);
    const network = new NetworkService(
        'https://example.test',
        transport,
        logger,
    );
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
    await expectReject(
        network.request({
            method: 'GET',
            path: '/invalid',
            retries: 99,
        }, scope),
        () => true,
        'invalid network retry configuration is rejected',
    );
    assert(
        network.stats().activeRequests === 0,
        'network validation failure does not leak a request scope',
    );

    const monitor = new PerformanceMonitor(logger);
    monitor.update(1 / 60);
    monitor.update(1 / 30);
    assert(monitor.snapshot().fps > 0, 'performance monitor produces FPS');
    const gauge = monitor.registerGauge('test.value', () => 7);
    let duplicateGaugeRejected = false;
    try {
        monitor.registerGauge('test.value', () => 8);
    } catch {
        duplicateGaugeRejected = true;
    }
    assert(duplicateGaugeRejected, 'performance monitor rejects duplicate gauges');
    gauge.dispose();
    monitor.dispose();
    scope.dispose();
    network.dispose();
    logger.dispose();

    const serverError: RawHttpResponse = {
        status: 500,
        headers: {},
        body: '{"error":true}',
    };
    const ok: RawHttpResponse = {
        status: 200,
        headers: {},
        body: '{"ok":true}',
    };
    const postTransport = new SequenceTransport([serverError, ok]);
    const postNetwork = new NetworkService('', postTransport, new Logger([]), {
        maxBackoffSeconds: 0.01,
    });
    const postScope = new LifetimeScope('post');
    await expectReject(
        postNetwork.request({
            method: 'POST',
            path: '/purchase',
            retries: 1,
        }, postScope),
        () => true,
        'non-idempotent POST reports the server failure',
    );
    assert(
        postTransport.calls === 1,
        'non-idempotent POST is never retried by the safe policy',
    );
    postScope.dispose();
    postNetwork.dispose();

    const idempotentTransport = new SequenceTransport([serverError, ok]);
    const idempotentNetwork = new NetworkService(
        '',
        idempotentTransport,
        new Logger([]),
        { maxBackoffSeconds: 0.01 },
    );
    const idempotentScope = new LifetimeScope('idempotent');
    const idempotentResult = await idempotentNetwork.request<{ ok: boolean }>({
        method: 'POST',
        path: '/claim',
        retries: 1,
        idempotencyKey: 'claim-1',
    }, idempotentScope);
    assert(
        idempotentResult.ok && idempotentTransport.calls === 2,
        'idempotent POST can retry a retryable transport response',
    );
    idempotentScope.dispose();
    idempotentNetwork.dispose();

    const decodeTransport = new SequenceTransport([ok, ok]);
    const decodeNetwork = new NetworkService('', decodeTransport, new Logger([]));
    const decodeScope = new LifetimeScope('decode');
    await expectReject(
        decodeNetwork.request({
            method: 'GET',
            path: '/decode',
            retries: 1,
            decode: () => {
                throw new Error('invalid payload');
            },
        }, decodeScope),
        (error) => error instanceof Error && error.message === 'invalid payload',
        'decoder errors surface to the caller',
    );
    assert(
        decodeTransport.calls === 1,
        'decoder errors never replay a completed server operation',
    );
    decodeScope.dispose();
    decodeNetwork.dispose();

    const timeoutNetwork = new NetworkService(
        '',
        new HangingTransport(),
        new Logger([]),
    );
    const timeoutScope = new LifetimeScope('timeout');
    await expectReject(
        timeoutNetwork.request({
            method: 'GET',
            path: '/timeout',
            timeoutSeconds: 0.01,
        }, timeoutScope),
        (error) => error instanceof NetworkTimeoutError,
        'wall-clock timeout rejects a hung transport',
    );
    timeoutScope.dispose();

    const cancelScope = new LifetimeScope('cancel-network');
    const cancelledRequest = timeoutNetwork.request({
        method: 'GET',
        path: '/cancel',
        timeoutSeconds: 5,
    }, cancelScope);
    cancelScope.dispose();
    await expectReject(
        cancelledRequest,
        (error) => error instanceof NetworkCancelledError,
        'disposing the owner cancels a request immediately',
    );
    timeoutNetwork.dispose();
}

function testLoggerIsolation(): void {
    const collecting = new CollectingSink();
    const originalConsoleError = console.error;
    console.error = () => undefined;
    try {
        const logger = new Logger([
            { write: () => { throw new Error('expected sink failure'); } },
            collecting,
        ]);
        const child = logger.child({ service: 'child' });
        child.info('still delivered');
        assert(
            collecting.entries.length === 1,
            'a failing log sink does not block remaining sinks',
        );
        logger.dispose();
        child.info('must not be delivered');
        assert(
            collecting.entries.length === 1,
            'disposing the root logger disables all child loggers',
        );
    } finally {
        console.error = originalConsoleError;
    }
}

async function run(): Promise<void> {
    testLifetimeScope();
    testScopedEvents();
    testCancellationIsolation();
    await testFeatureInstaller();
    testFairyBinderGuard();
    testScreenLayout();
    testTimeDomains();
    testUIOrdering();
    await testSaveRecovery();
    testObjectPool();
    await testNetworkAndPerformance();
    testLoggerIsolation();
    console.log('Core architecture tests passed.');
}

run().catch((error: unknown) => {
    throw error;
});
