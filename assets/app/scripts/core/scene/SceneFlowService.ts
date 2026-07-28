import { Asset, director } from 'cc';
import { AssetKey, IAssetService } from '../assets/AssetTypes';
import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import { TypedEventBus } from '../events/TypedEventBus';

export interface SceneRoute {
    readonly id: string;
    readonly sceneName?: string;
    readonly bundle?: string;
    readonly preload?: readonly AssetKey<Asset>[];
    readonly install: (scope: LifetimeScope) => void | Promise<void>;
}

export interface SceneFlowEvents {
    'scene/changing': {
        readonly from?: string;
        readonly to: string;
    };
    'scene/changed': {
        readonly from?: string;
        readonly to: string;
    };
    'scene/change-failed': {
        readonly from?: string;
        readonly to: string;
        readonly error: unknown;
    };
}

export class SceneFlowService implements IDisposable {
    private readonly routes = new Map<string, SceneRoute>();
    private navigationQueue: Promise<void> = Promise.resolve();
    private activeScope?: LifetimeScope;
    private activeRouteId?: string;
    private _disposed = false;

    public constructor(
        private readonly appScope: LifetimeScope,
        private readonly assets: IAssetService,
        private readonly events: TypedEventBus<SceneFlowEvents>,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public get currentRoute(): string | undefined {
        return this.activeRouteId;
    }

    public register(route: SceneRoute): void {
        this.assertActive();
        if (this.routes.has(route.id)) {
            throw new Error(`Scene route "${route.id}" is already registered.`);
        }
        this.routes.set(route.id, route);
    }

    public go(routeId: string): Promise<void> {
        this.assertActive();
        const operation = this.navigationQueue.then(
            () => this.navigate(routeId),
        );
        this.navigationQueue = operation.then(
            () => undefined,
            () => undefined,
        );
        return operation;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.activeScope?.dispose();
        this.activeScope = undefined;
        this.activeRouteId = undefined;
        this.routes.clear();
    }

    private async navigate(routeId: string): Promise<void> {
        if (routeId === this.activeRouteId) {
            return;
        }

        const route = this.routes.get(routeId);
        if (!route) {
            throw new Error(`Scene route "${routeId}" is not registered.`);
        }

        const from = this.activeRouteId;
        this.events.emit('scene/changing', { from, to: routeId });
        const nextScope = this.appScope.createChild(`scene:${routeId}`);

        try {
            if (route.bundle) {
                await this.assets.loadBundle(route.bundle);
            }
            if (route.preload?.length) {
                await this.assets.preload(route.preload);
            }
            if (route.sceneName) {
                await this.loadScene(route.sceneName);
            }

            this.activeScope?.dispose();
            this.activeScope = nextScope;
            this.activeRouteId = routeId;
            await route.install(nextScope);
            this.events.emit('scene/changed', { from, to: routeId });
        } catch (error: unknown) {
            nextScope.dispose();
            if (this.activeScope === nextScope) {
                this.activeScope = undefined;
                this.activeRouteId = undefined;
            }
            this.events.emit('scene/change-failed', {
                from,
                to: routeId,
                error,
            });
            throw error;
        }
    }

    private loadScene(sceneName: string): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            director.preloadScene(sceneName, (preloadError) => {
                if (preloadError) {
                    reject(preloadError);
                    return;
                }
                director.loadScene(sceneName, (loadError) => {
                    if (loadError) {
                        reject(loadError);
                        return;
                    }
                    resolve();
                });
            });
        });
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('SceneFlowService is disposed.');
        }
    }
}
