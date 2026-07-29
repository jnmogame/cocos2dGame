import { Node } from 'cc';
import { AudioService } from '../core/audio/AudioService';
import { AssetService } from '../core/assets/AssetService';
import { IAssetService } from '../core/assets/AssetTypes';
import { ConfigService } from '../core/config/ConfigService';
import { RuntimeConfig } from '../core/config/RuntimeConfig';
import {
    ServiceRegistry,
    ServiceToken,
    createServiceToken,
} from '../core/di/ServiceRegistry';
import { TypedEventBus } from '../core/events/TypedEventBus';
import { LifetimeScope } from '../core/lifecycle/LifetimeScope';
import {
    ConsoleLogSink,
    LogEntry,
    Logger,
    RingBufferLogSink,
} from '../core/logging/Logger';
import {
    FetchHttpTransport,
    NetworkService,
} from '../core/network/NetworkService';
import { PerformanceMonitor } from '../core/performance/PerformanceMonitor';
import { PoolService } from '../core/pool/PoolService';
import { LocalStorageAdapter } from '../core/save/LocalStorageAdapter';
import { SaveService } from '../core/save/SaveService';
import {
    SceneFlowEvents,
    SceneFlowService,
} from '../core/scene/SceneFlowService';
import {
    IScreenAdapter,
} from '../core/screen/ScreenAdapter';
import { TimeService } from '../core/time/TimeService';
import { IUIService } from '../core/ui/UIContracts';
import { UIService } from '../core/ui/UIService';
import { FAIRY_SCREEN_INDEX } from '../generated/fairy/FairyCatalog.generated';
import {
    FairyGUIService,
    IFairyGUIService,
} from '../presentation/fairy/FairyGUIService';
import {
    FairySceneRuntime,
    FairySceneRuntimeRegistry,
} from '../presentation/fairy/FairySceneRuntime';

export interface AppDiagnosticsSnapshot {
    readonly capturedAt: number;
    readonly applicationId: string;
    readonly environment: string;
    readonly scene: ReturnType<SceneFlowService['stats']>;
    readonly assets: ReturnType<IAssetService['stats']>;
    readonly fairy: ReturnType<IFairyGUIService['stats']>;
    readonly ui: ReturnType<IUIService['stats']>;
    readonly network: ReturnType<NetworkService['stats']>;
    readonly save: ReturnType<SaveService['stats']>;
    readonly config: ReturnType<ConfigService['stats']>;
    readonly audio: ReturnType<AudioService['stats']>;
    readonly pools: ReturnType<PoolService['stats']>;
    readonly performance: ReturnType<PerformanceMonitor['snapshot']>;
    readonly recentLogs: readonly LogEntry[];
}

export const SERVICE_TOKENS = {
    appScope: createServiceToken<LifetimeScope>('AppScope'),
    runtime: createServiceToken<Readonly<RuntimeConfig>>('RuntimeConfig'),
    events: createServiceToken<TypedEventBus<SceneFlowEvents>>('EventBus'),
    assets: createServiceToken<IAssetService>('AssetService'),
    time: createServiceToken<TimeService>('TimeService'),
    screen: createServiceToken<IScreenAdapter>('ScreenAdapter'),
    fairy: createServiceToken<IFairyGUIService>('FairyGUIService'),
    ui: createServiceToken<IUIService>('UIService'),
    sceneFlow: createServiceToken<SceneFlowService>('SceneFlowService'),
    logger: createServiceToken<Logger>('Logger'),
    logBuffer: createServiceToken<RingBufferLogSink>('LogBuffer'),
    config: createServiceToken<ConfigService>('ConfigService'),
    save: createServiceToken<SaveService>('SaveService'),
    audio: createServiceToken<AudioService>('AudioService'),
    pools: createServiceToken<PoolService>('PoolService'),
    network: createServiceToken<NetworkService>('NetworkService'),
    performance: createServiceToken<PerformanceMonitor>('PerformanceMonitor'),
} satisfies Record<string, ServiceToken<unknown>>;

export class AppContext {
    public readonly scope: LifetimeScope;
    public readonly runtime: Readonly<RuntimeConfig>;
    public readonly events: TypedEventBus<SceneFlowEvents>;
    public readonly assets: IAssetService;
    public readonly time: TimeService;
    public readonly screen: IScreenAdapter;
    public readonly fairy: IFairyGUIService;
    public readonly ui: IUIService;
    public readonly sceneFlow: SceneFlowService;
    public readonly logger: Logger;
    public readonly logBuffer: RingBufferLogSink;
    public readonly config: ConfigService;
    public readonly save: SaveService;
    public readonly audio: AudioService;
    public readonly pools: PoolService;
    public readonly network: NetworkService;
    public readonly performance: PerformanceMonitor;

    public constructor(private readonly services: ServiceRegistry) {
        this.scope = services.resolve(SERVICE_TOKENS.appScope);
        this.runtime = services.resolve(SERVICE_TOKENS.runtime);
        this.events = services.resolve(SERVICE_TOKENS.events);
        this.assets = services.resolve(SERVICE_TOKENS.assets);
        this.time = services.resolve(SERVICE_TOKENS.time);
        this.screen = services.resolve(SERVICE_TOKENS.screen);
        // FairyGUI is created before UIService so active views are disposed
        // before GRoot and its package registry during AppScope teardown.
        this.fairy = services.resolve(SERVICE_TOKENS.fairy);
        this.ui = services.resolve(SERVICE_TOKENS.ui);
        this.sceneFlow = services.resolve(SERVICE_TOKENS.sceneFlow);
        this.logger = services.resolve(SERVICE_TOKENS.logger);
        this.logBuffer = services.resolve(SERVICE_TOKENS.logBuffer);
        this.config = services.resolve(SERVICE_TOKENS.config);
        this.save = services.resolve(SERVICE_TOKENS.save);
        this.audio = services.resolve(SERVICE_TOKENS.audio);
        this.pools = services.resolve(SERVICE_TOKENS.pools);
        this.network = services.resolve(SERVICE_TOKENS.network);
        this.performance = services.resolve(SERVICE_TOKENS.performance);
    }

    public dispose(): void {
        this.scope.dispose();
    }

    /**
     * Read-only support snapshot suitable for an in-game diagnostics panel or
     * a crash-report attachment. It contains no save payloads or credentials.
     */
    public diagnostics(): AppDiagnosticsSnapshot {
        return {
            capturedAt: Date.now(),
            applicationId: this.runtime.applicationId,
            environment: this.runtime.environment,
            scene: this.sceneFlow.stats(),
            assets: this.assets.stats(),
            fairy: this.fairy.stats(),
            ui: this.ui.stats(),
            network: this.network.stats(),
            save: this.save.stats(),
            config: this.config.stats(),
            audio: this.audio.stats(),
            pools: this.pools.stats(),
            performance: this.performance.snapshot(),
            recentLogs: this.logBuffer.snapshot(),
        };
    }
}

export function createAppContext(
    uiRoot: Node,
    audioRoot: Node,
    canvasRoot: Node,
    screen: IScreenAdapter,
    runtime: Readonly<RuntimeConfig>,
): AppContext {
    const services = new ServiceRegistry();
    const appScope = new LifetimeScope('app', (scopeName, error) => {
        console.error(`[Dispose:${scopeName}]`, error);
    });

    try {
        services
        .registerValue(SERVICE_TOKENS.appScope, appScope)
        .registerValue(SERVICE_TOKENS.runtime, runtime)
        .registerValue(SERVICE_TOKENS.screen, appScope.own(screen))
        .registerSingleton(SERVICE_TOKENS.logBuffer, () => (
            new RingBufferLogSink(runtime.logging.ringBufferCapacity)
        ))
        .registerSingleton(SERVICE_TOKENS.logger, (registry) => (
            appScope.own(new Logger([
                new ConsoleLogSink(),
                registry.resolve(SERVICE_TOKENS.logBuffer),
            ], runtime.logging.minimumLevel))
        ))
        .registerSingleton(SERVICE_TOKENS.events, (registry) => (
            appScope.own(new TypedEventBus<SceneFlowEvents>(
                (eventName, error) => registry
                    .resolve(SERVICE_TOKENS.logger)
                    .error(
                        `Event listener for "${eventName}" failed.`,
                        error,
                    ),
            ))
        ))
        .registerSingleton(SERVICE_TOKENS.assets, () => (
            appScope.own(new AssetService())
        ))
        .registerSingleton(SERVICE_TOKENS.time, (registry) => (
            appScope.own(new TimeService({
                onCallbackError: (error) => registry
                    .resolve(SERVICE_TOKENS.logger)
                    .error('Time callback failed.', error, {
                        service: 'time',
                    }),
            }))
        ))
        .registerSingleton(SERVICE_TOKENS.fairy, (registry) => (
            appScope.own(new FairyGUIService(
                canvasRoot,
                uiRoot,
                registry.resolve(SERVICE_TOKENS.assets),
                registry.resolve(SERVICE_TOKENS.screen),
                registry.resolve(SERVICE_TOKENS.logger).child({
                    service: 'fairy-gui',
                }),
            ))
        ))
        .registerSingleton(SERVICE_TOKENS.config, (registry) => (
            appScope.own(new ConfigService(
                registry.resolve(SERVICE_TOKENS.assets),
                appScope,
            ))
        ))
        .registerSingleton(SERVICE_TOKENS.save, () => (
            appScope.own(new SaveService(
                new LocalStorageAdapter(),
                runtime.persistence.namespace,
            ))
        ))
        .registerSingleton(SERVICE_TOKENS.pools, () => (
            appScope.own(new PoolService())
        ))
        .registerSingleton(SERVICE_TOKENS.network, (registry) => (
            appScope.own(new NetworkService(
                runtime.network.baseUrl,
                new FetchHttpTransport(),
                registry.resolve(SERVICE_TOKENS.logger).child({ service: 'network' }),
                {
                    defaultTimeoutSeconds: runtime.network.defaultTimeoutSeconds,
                    maxRetries: runtime.network.maxRetries,
                    maxBackoffSeconds: runtime.network.maxBackoffSeconds,
                },
            ))
        ))
        .registerSingleton(SERVICE_TOKENS.performance, (registry) => (
            appScope.own(new PerformanceMonitor(
                registry.resolve(SERVICE_TOKENS.logger).child({ service: 'performance' }),
                runtime.performance.sampleWindow,
                runtime.performance.slowFrameMs,
            ))
        ))
        .registerSingleton(SERVICE_TOKENS.audio, (registry) => (
            appScope.own(new AudioService(
                audioRoot,
                registry.resolve(SERVICE_TOKENS.assets),
                appScope,
                registry.resolve(SERVICE_TOKENS.logger).child({ service: 'audio' }),
                runtime.audio.maxEffectVoices,
                runtime.audio.maxVoiceVoices,
            ))
        ))
        .registerSingleton(SERVICE_TOKENS.ui, (registry) => (
            appScope.own(new UIService(
                registry.resolve(SERVICE_TOKENS.fairy),
                appScope,
                (message, error) => registry
                    .resolve(SERVICE_TOKENS.logger)
                    .error(message, error, { service: 'ui' }),
            ))
        ))
        .registerSingleton(SERVICE_TOKENS.sceneFlow, (registry) => (
            appScope.own(new SceneFlowService(
                appScope,
                registry.resolve(SERVICE_TOKENS.assets),
                registry.resolve(SERVICE_TOKENS.events),
            ))
        ));

        const context = new AppContext(services);
        appScope.own(FairySceneRuntimeRegistry.install(new FairySceneRuntime(
            context.fairy,
            context.logger.child({ service: 'fairy-scene' }),
            FAIRY_SCREEN_INDEX,
        )));
        appScope.own(context.performance.registerGauge(
            'assets.records',
            () => context.assets.stats().records,
        ));
        appScope.own(context.performance.registerGauge(
            'assets.references',
            () => context.assets.stats().references,
        ));
        appScope.own(context.performance.registerGauge(
            'pools.active',
            () => context.pools.stats().reduce((total, pool) => total + pool.active, 0),
        ));
        appScope.own(context.performance.registerGauge(
            'audio.effects',
            () => context.audio.stats().effectVoices,
        ));
        appScope.own(context.performance.registerGauge(
            'fairy.packages',
            () => context.fairy.stats().packages,
        ));
        appScope.own(context.performance.registerGauge(
            'fairy.packageReferences',
            () => context.fairy.stats().references,
        ));
        appScope.own(context.performance.registerGauge(
            'fairy.views',
            () => context.fairy.stats().views,
        ));
        services.seal();
        return context;
    } catch (error: unknown) {
        appScope.dispose();
        throw error;
    }
}
