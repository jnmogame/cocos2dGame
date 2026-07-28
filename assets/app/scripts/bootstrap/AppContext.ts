import { Node } from 'cc';
import { AssetService } from '../core/assets/AssetService';
import { IAssetService } from '../core/assets/AssetTypes';
import {
    ServiceRegistry,
    ServiceToken,
    createServiceToken,
} from '../core/di/ServiceRegistry';
import { TypedEventBus } from '../core/events/TypedEventBus';
import { LifetimeScope } from '../core/lifecycle/LifetimeScope';
import {
    SceneFlowEvents,
    SceneFlowService,
} from '../core/scene/SceneFlowService';
import { TimeService } from '../core/time/TimeService';
import { IUIService } from '../core/ui/UIContracts';
import { UIService } from '../core/ui/UIService';

export const SERVICE_TOKENS = {
    appScope: createServiceToken<LifetimeScope>('AppScope'),
    events: createServiceToken<TypedEventBus<SceneFlowEvents>>('EventBus'),
    assets: createServiceToken<IAssetService>('AssetService'),
    time: createServiceToken<TimeService>('TimeService'),
    ui: createServiceToken<IUIService>('UIService'),
    sceneFlow: createServiceToken<SceneFlowService>('SceneFlowService'),
} satisfies Record<string, ServiceToken<unknown>>;

export class AppContext {
    public readonly scope: LifetimeScope;
    public readonly events: TypedEventBus<SceneFlowEvents>;
    public readonly assets: IAssetService;
    public readonly time: TimeService;
    public readonly ui: IUIService;
    public readonly sceneFlow: SceneFlowService;

    public constructor(private readonly services: ServiceRegistry) {
        this.scope = services.resolve(SERVICE_TOKENS.appScope);
        this.events = services.resolve(SERVICE_TOKENS.events);
        this.assets = services.resolve(SERVICE_TOKENS.assets);
        this.time = services.resolve(SERVICE_TOKENS.time);
        this.ui = services.resolve(SERVICE_TOKENS.ui);
        this.sceneFlow = services.resolve(SERVICE_TOKENS.sceneFlow);
    }

    public dispose(): void {
        this.scope.dispose();
    }
}

export function createAppContext(uiRoot: Node): AppContext {
    const services = new ServiceRegistry();
    const appScope = new LifetimeScope('app', (scopeName, error) => {
        console.error(`[Dispose:${scopeName}]`, error);
    });

    services
        .registerValue(SERVICE_TOKENS.appScope, appScope)
        .registerSingleton(SERVICE_TOKENS.events, () => (
            appScope.own(new TypedEventBus<SceneFlowEvents>())
        ))
        .registerSingleton(SERVICE_TOKENS.assets, () => (
            appScope.own(new AssetService())
        ))
        .registerSingleton(SERVICE_TOKENS.time, () => (
            appScope.own(new TimeService())
        ))
        .registerSingleton(SERVICE_TOKENS.ui, () => (
            appScope.own(new UIService(uiRoot, appScope))
        ))
        .registerSingleton(SERVICE_TOKENS.sceneFlow, (registry) => (
            appScope.own(new SceneFlowService(
                appScope,
                registry.resolve(SERVICE_TOKENS.assets),
                registry.resolve(SERVICE_TOKENS.events),
            ))
        ));

    const context = new AppContext(services);
    services.seal();
    return context;
}
