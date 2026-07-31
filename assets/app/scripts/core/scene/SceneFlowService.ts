import {
    Asset,
    AssetManager,
    director,
} from 'cc';
import { AssetKey, IAssetService } from '../assets/AssetTypes';
import { DisposableAction, IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import { TypedEventBus } from '../events/TypedEventBus';

export interface SceneDefinition {
    readonly id: string;
    readonly sceneName?: string;
    readonly bundle?: string;
}

export interface SceneRoute extends SceneDefinition {
    readonly preload?: readonly AssetKey<Asset>[];
    readonly install: (scope: LifetimeScope) => void | Promise<void>;
}

export interface SceneRouteConfiguration {
    readonly preload?: readonly AssetKey<Asset>[];
    readonly install?: (scope: LifetimeScope) => void | Promise<void>;
}

export type SceneReference = string | Readonly<{ id: string }>;

export function sceneRouteId(reference: SceneReference): string {
    const id = typeof reference === 'string' ? reference : reference.id;
    if (!id.trim()) {
        throw new Error('Scene route id cannot be empty.');
    }
    return id;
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
        /**
         * True when the previous logical scene and its scope are still active.
         */
        readonly recoverable: boolean;
        /**
         * True when Creator already committed the target Scene and rollback is
         * physically impossible.
         */
        readonly sceneCommitted: boolean;
    };
}

export interface SceneFlowStats {
    readonly routes: number;
    readonly currentRoute?: string;
    readonly pendingRoute?: string;
    readonly queued: boolean;
}

export class SceneFlowService implements IDisposable {
    private readonly routes = new Map<string, SceneRoute>();
    private navigationQueue: Promise<void> = Promise.resolve();
    private activeScope?: LifetimeScope;
    private transitionScope?: LifetimeScope;
    private activeRouteId?: string;
    private targetRouteId?: string;
    private _disposed = false;
    private queuedNavigations = 0;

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

    public get pendingRoute(): string | undefined {
        return this.targetRouteId;
    }

    public register(
        route: SceneRoute,
        ownerScope?: LifetimeScope,
    ): IDisposable {
        this.assertActive();
        if (this.routes.has(route.id)) {
            throw new Error(`Scene route "${route.id}" is already registered.`);
        }
        this.routes.set(route.id, route);
        const registration = new DisposableAction(() => {
            if (this.routes.get(route.id) !== route) {
                return;
            }
            this.routes.delete(route.id);
            if (this.targetRouteId === route.id) {
                this.transitionScope?.dispose();
                this.transitionScope = undefined;
                this.targetRouteId = undefined;
            }
            if (this.activeRouteId === route.id) {
                this.activeScope?.dispose();
                this.activeScope = undefined;
                this.activeRouteId = undefined;
            }
        });
        return ownerScope?.own(registration) ?? registration;
    }

    /**
     * Registers generated Creator Scene definitions with no-op enter hooks.
     * Features only configure the scenes that actually need business setup.
     */
    public registerCatalog(
        definitions: readonly SceneDefinition[],
        ownerScope: LifetimeScope,
    ): void {
        for (const definition of definitions) {
            this.register({
                ...definition,
                install: () => undefined,
            }, ownerScope);
        }
    }

    public configure(
        reference: SceneReference,
        configuration: SceneRouteConfiguration,
        ownerScope?: LifetimeScope,
    ): IDisposable {
        this.assertActive();
        const id = sceneRouteId(reference);
        const previous = this.routes.get(id);
        if (!previous) {
            throw new Error(
                `Scene route "${id}" is not registered. Generated scenes are `
                + 'registered before Feature installation.',
            );
        }
        const install = configuration.install
            ? async (scope: LifetimeScope): Promise<void> => {
                await previous.install(scope);
                await configuration.install?.(scope);
            }
            : previous.install;
        const configured: SceneRoute = {
            ...previous,
            preload: configuration.preload ?? previous.preload,
            install,
        };
        this.routes.set(id, configured);
        const registration = new DisposableAction(() => {
            if (this.routes.get(id) === configured) {
                this.routes.set(id, previous);
            }
        });
        return ownerScope?.own(registration) ?? registration;
    }

    public go(reference: SceneReference): Promise<void> {
        const routeId = sceneRouteId(reference);
        this.assertActive();
        this.queuedNavigations += 1;
        const operation = this.navigationQueue.then(
            () => this.navigate(routeId),
        );
        this.navigationQueue = operation.then(
            () => undefined,
            () => undefined,
        );
        return operation.then(
            () => {
                this.queuedNavigations = Math.max(
                    0,
                    this.queuedNavigations - 1,
                );
            },
            (error: unknown) => {
                this.queuedNavigations = Math.max(
                    0,
                    this.queuedNavigations - 1,
                );
                throw error;
            },
        );
    }

    public stats(): SceneFlowStats {
        return {
            routes: this.routes.size,
            currentRoute: this.activeRouteId,
            pendingRoute: this.targetRouteId,
            queued: this.queuedNavigations > 0,
        };
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.transitionScope?.dispose();
        this.transitionScope = undefined;
        this.targetRouteId = undefined;
        this.activeScope?.dispose();
        this.activeScope = undefined;
        this.activeRouteId = undefined;
        this.routes.clear();
    }

    private async navigate(routeId: string): Promise<void> {
        this.assertActive();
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
        this.transitionScope = nextScope;
        this.targetRouteId = routeId;
        const previousScope = this.activeScope;
        const previousRouteId = this.activeRouteId;
        let physicalSceneCommitted = false;

        try {
            const bundleHandle = route.bundle
                ? await this.assets.acquireBundle(route.bundle, nextScope)
                : undefined;
            this.assertTransitionActive(nextScope);
            if (route.preload?.length) {
                await this.assets.preload(route.preload, nextScope);
                this.assertTransitionActive(nextScope);
            }
            if (route.sceneName) {
                await this.loadScene(
                    route.sceneName,
                    bundleHandle?.bundle,
                );
                this.assertTransitionActive(nextScope);
                physicalSceneCommitted = true;
                previousScope?.dispose();
                if (this.activeScope === previousScope) {
                    this.activeScope = undefined;
                    this.activeRouteId = undefined;
                }
            }

            await route.install(nextScope);
            this.assertTransitionActive(nextScope);
            if (!physicalSceneCommitted) {
                previousScope?.dispose();
            }
            this.activeScope = nextScope;
            this.activeRouteId = routeId;
            this.transitionScope = undefined;
            this.targetRouteId = undefined;
            this.events.emit('scene/changed', { from, to: routeId });
        } catch (error: unknown) {
            nextScope.dispose();
            if (this.transitionScope === nextScope) {
                this.transitionScope = undefined;
                this.targetRouteId = undefined;
            }
            if (!physicalSceneCommitted
                && !this._disposed
                && previousScope
                && !previousScope.disposed) {
                this.activeScope = previousScope;
                this.activeRouteId = previousRouteId;
            }
            if (!this._disposed) {
                const recoverable = !physicalSceneCommitted
                    && Boolean(previousScope && !previousScope.disposed);
                this.events.emit('scene/change-failed', {
                    from,
                    to: routeId,
                    error,
                    recoverable,
                    sceneCommitted: physicalSceneCommitted,
                });
            }
            throw error;
        }
    }

    private loadScene(
        sceneName: string,
        bundle?: AssetManager.Bundle,
    ): Promise<void> {
        if (bundle) {
            return new Promise<void>((resolve, reject) => {
                bundle.loadScene(sceneName, (error, sceneAsset) => {
                    if (error || !sceneAsset) {
                        reject(error ?? new Error(
                            `Bundle "${bundle.name}" returned no SceneAsset `
                            + `for "${sceneName}".`,
                        ));
                        return;
                    }
                    director.runScene(sceneAsset, undefined, (runError) => {
                        if (runError) {
                            reject(runError);
                            return;
                        }
                        resolve();
                    });
                });
            });
        }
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

    private assertTransitionActive(scope: LifetimeScope): void {
        this.assertActive();
        if (scope.disposed || this.transitionScope !== scope) {
            throw new Error('Scene transition was cancelled.');
        }
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('SceneFlowService is disposed.');
        }
    }
}
