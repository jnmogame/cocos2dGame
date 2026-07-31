import {
    BlockInputEvents,
    Node,
} from 'cc';
import { DisposableAction, IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import {
    IUIRenderBridge,
    IUIService,
    NativeUIHost,
    NativeUIHostOptions,
    UIHandle,
    normalizeUIOrder,
    UIRenderMount,
    UIRoute,
    UIServiceStats,
    UIView,
} from './UIContracts';
import {
    ScopedUI,
    UIContract,
    UIRouteReference,
    uiRouteId,
} from './ScopedUI';

interface UIInstance {
    readonly route: UIRoute<unknown, unknown>;
    readonly view: UIView<unknown>;
    readonly scope: LifetimeScope;
    readonly handle: ManagedUIHandle<unknown>;
    readonly renderMount?: UIRenderMount;
    order: number;
    /**
     * Number of live owner scopes that currently keep a singleton open.
     * Explicit close() still tears the instance down immediately.
     */
    ownerCount: number;
}

interface CachedUIView {
    readonly route: UIRoute<unknown, unknown>;
    readonly view: UIView<unknown>;
    readonly scope: LifetimeScope;
}

export type UIServiceErrorHandler = (
    message: string,
    error: unknown,
) => void;

class ManagedUIHandle<TResult> implements UIHandle<TResult> {
    public readonly result: Promise<TResult | undefined>;
    private resolveResult!: (result: TResult | undefined) => void;
    private _disposed = false;

    public constructor(
        public readonly routeId: string,
        private readonly readOrder: () => number,
        private readonly requestOrder: (order: number) => void,
        private readonly requestClose: (result: TResult | undefined) => void,
    ) {
        this.result = new Promise<TResult | undefined>((resolve) => {
            this.resolveResult = resolve;
        });
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public get order(): number {
        return this.readOrder();
    }

    public setOrder(order: number): void {
        if (!this._disposed) {
            this.requestOrder(order);
        }
    }

    public close(result?: TResult): void {
        if (!this._disposed) {
            this.requestClose(result);
        }
    }

    public finish(result: TResult | undefined): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.resolveResult(result);
    }

    public dispose(): void {
        this.close();
    }
}

/**
 * Scope-owned lease over a shared singleton instance. Releasing one owner
 * does not close the UI while other owners remain. Explicit close() still
 * closes the shared instance for everyone.
 */
class SingletonOwnerHandle<TResult> implements UIHandle<TResult> {
    private _disposed = false;

    public constructor(
        private readonly shared: ManagedUIHandle<TResult>,
        private readonly releaseOwner: () => void,
    ) {}

    public get routeId(): string {
        return this.shared.routeId;
    }

    public get disposed(): boolean {
        return this._disposed || this.shared.disposed;
    }

    public get order(): number {
        return this.shared.order;
    }

    public get result(): Promise<TResult | undefined> {
        return this.shared.result;
    }

    public setOrder(order: number): void {
        if (!this._disposed) {
            this.shared.setOrder(order);
        }
    }

    public close(result?: TResult): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.shared.close(result);
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.releaseOwner();
    }
}

class ManagedNativeUIHost implements NativeUIHost {
    private _disposed = false;

    public constructor(
        public readonly node: Node,
        private readonly mount: UIRenderMount,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public get order(): number {
        return this.mount.order;
    }

    public bringToFront(): void {
        if (!this._disposed) {
            this.mount.bringToFront();
        }
    }

    public add(node: Node): void {
        if (this._disposed) {
            throw new Error(`Native UI host "${this.node.name}" is disposed.`);
        }
        node.setParent(this.node);
    }

    public setOrder(order: number): void {
        if (!this._disposed) {
            this.mount.setOrder(normalizeUIOrder(order));
        }
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.mount.dispose();
        if (this.node.isValid) {
            this.node.destroy();
        }
    }
}

/**
 * Route-based UI stack with transactional open/close semantics.
 *
 * A route is committed to the public stack only after creation and open hooks
 * succeed. Singleton creation is deduplicated and cached instances are
 * detached from the render tree instead of being destroyed.
 */
export class UIService implements IUIService {
    private readonly routes = new Map<string, UIRoute<unknown, unknown>>();
    private readonly instances = new Map<string, UIInstance[]>();
    private readonly stack: UIInstance[] = [];
    private readonly cachedViews = new Map<string, CachedUIView>();
    private readonly pendingSingletons = new Map<string, Promise<void>>();
    private readonly uiScope: LifetimeScope;
    private _disposed = false;

    public constructor(
        private readonly renderBridge: IUIRenderBridge,
        appScope: LifetimeScope,
        private readonly onError: UIServiceErrorHandler = (
            message,
            error,
        ) => console.error(message, error),
    ) {
        this.uiScope = appScope.createChild('ui');
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public register<TParams, TResult>(
        route: UIRoute<TParams, TResult>,
        ownerScope?: LifetimeScope,
    ): IDisposable {
        this.assertActive();
        if (this.routes.has(route.id)) {
            throw new Error(`UI route "${route.id}" is already registered.`);
        }
        if (route.cache === 'instance' && route.mode !== 'singleton') {
            throw new Error(
                `UI route "${route.id}" uses instance caching but is not a singleton.`,
            );
        }
        const registered = route as UIRoute<unknown, unknown>;
        this.routes.set(route.id, registered);
        const registration = new DisposableAction(() => {
            if (this.routes.get(route.id) !== registered) {
                return;
            }
            this.routes.delete(route.id);
            this.closeRoute(route.id);
            const cached = this.cachedViews.get(route.id);
            if (cached) {
                this.cachedViews.delete(route.id);
                cached.scope.dispose();
            }
        });
        return ownerScope?.own(registration) ?? registration;
    }

    public async open<TParams, TResult>(
        routeReference: UIContract<TParams, TResult> | UIRouteReference,
        params: TParams,
        ownerScope: LifetimeScope,
    ): Promise<UIHandle<TResult>> {
        const routeId = uiRouteId(routeReference);
        this.assertActive();
        this.assertOwnerActive(routeId, ownerScope);
        const route = this.routes.get(routeId) as UIRoute<TParams, TResult> | undefined;
        if (!route) {
            throw new Error(`UI route "${routeId}" is not registered.`);
        }

        if (route.mode === 'singleton') {
            const existing = this.instances.get(routeId)?.[0];
            if (existing) {
                return this.reuseSingleton(
                    existing,
                    params,
                    ownerScope,
                ) as UIHandle<TResult>;
            }
            const pending = this.pendingSingletons.get(routeId);
            if (pending) {
                await pending;
                this.assertActive();
                this.assertOwnerActive(routeId, ownerScope);
                const created = this.instances.get(routeId)?.[0];
                if (created) {
                    return this.reuseSingleton(
                        created,
                        params,
                        ownerScope,
                    ) as UIHandle<TResult>;
                }
                // The first owner may have closed the singleton immediately
                // after creation. Start a fresh transaction for this owner.
                return this.open(routeId, params, ownerScope);
            }
        }

        const operation = this.createAndOpen(route, params, ownerScope);
        if (route.mode === 'singleton') {
            const completion = operation.then(
                () => undefined,
                (error: unknown) => {
                    throw error;
                },
            );
            this.pendingSingletons.set(routeId, completion);
            completion.then(
                () => this.clearPendingSingleton(routeId, completion),
                () => this.clearPendingSingleton(routeId, completion),
            );
        }
        return operation;
    }

    public createNativeHost(
        options: NativeUIHostOptions,
        ownerScope: LifetimeScope,
    ): NativeUIHost {
        this.assertActive();
        const order = normalizeUIOrder(options.order);
        const node = new Node(options.name ?? `NativeHost:${options.layer}`);
        try {
            const mount = this.renderBridge.mountNative(node, {
                name: options.name ?? node.name,
                layer: options.layer,
                order,
                modal: options.modal ?? false,
            });
            return ownerScope.own(new ManagedNativeUIHost(node, mount));
        } catch (error: unknown) {
            if (node.isValid) {
                node.destroy();
            }
            throw error;
        }
    }

    public scoped(ownerScope: LifetimeScope): ScopedUI {
        this.assertActive();
        return new ScopedUI(this, ownerScope);
    }

    public stats(): UIServiceStats {
        return {
            routes: this.routes.size,
            instances: this.stack.length,
            cachedInstances: this.cachedViews.size,
            pendingSingletons: this.pendingSingletons.size,
        };
    }

    public hasRoute(route: UIRouteReference): boolean {
        return this.routes.has(uiRouteId(route));
    }

    public isOpen(route: UIRouteReference): boolean {
        return Boolean(this.instances.get(uiRouteId(route))?.length);
    }

    public closeTop(result?: unknown): boolean {
        const top = this.stack[this.stack.length - 1];
        if (!top) {
            return false;
        }
        this.closeInstance(top, result);
        return true;
    }

    public close<TParams = void, TResult = void>(
        route: UIContract<TParams, TResult> | UIRouteReference,
        result?: TResult,
    ): boolean {
        return this.closeRoute(uiRouteId(route), result);
    }

    public closeRoute(routeId: string, result?: unknown): boolean {
        const routeInstances = this.instances.get(routeId);
        if (!routeInstances) {
            return false;
        }
        for (const instance of Array.from(routeInstances)) {
            this.closeInstance(instance, result);
        }
        return true;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;

        for (const instance of Array.from(this.stack).reverse()) {
            this.closeInstance(instance, undefined);
        }
        for (const cached of this.cachedViews.values()) {
            cached.scope.dispose();
        }
        this.cachedViews.clear();
        this.pendingSingletons.clear();
        this.routes.clear();
        this.uiScope.dispose();
    }

    private async createAndOpen<TParams, TResult>(
        route: UIRoute<TParams, TResult>,
        params: TParams,
        ownerScope: LifetimeScope,
    ): Promise<UIHandle<TResult>> {
        const cached = route.cache === 'instance'
            ? this.cachedViews.get(route.id)
            : undefined;
        if (cached) {
            this.cachedViews.delete(route.id);
        }

        const scope = cached?.scope ?? this.uiScope.createChild(route.id);
        let view = cached?.view as UIView<TParams> | undefined;
        const fresh = !view;
        let renderMount: UIRenderMount | undefined;
        let instance: UIInstance | undefined;
        let committed = false;

        try {
            if (!view) {
                view = await route.create(scope);
                const ownedView = view;
                scope.defer(() => this.destroyView(ownedView));
            }
            this.assertActive();
            this.assertRouteActive(route);
            this.assertOwnerActive(route.id, ownerScope);

            const order = normalizeUIOrder(route.order);
            let mutableInstance!: UIInstance;
            const handle = new ManagedUIHandle<TResult>(
                route.id,
                () => mutableInstance.order,
                (nextOrder) => this.setInstanceOrder(
                    mutableInstance,
                    nextOrder,
                ),
                (result) => this.closeInstance(mutableInstance, result),
            );

            if (view.mount) {
                view.mount({
                    layer: route.layer,
                    order,
                    modal: route.modal ?? false,
                });
            } else {
                renderMount = this.renderBridge.mountNative(view.node, {
                    name: `NativeRoute:${route.id}`,
                    layer: route.layer,
                    order,
                    modal: route.modal ?? false,
                });
            }
            if (route.modal
                && !view.handlesModalInput
                && !view.node.getComponent(BlockInputEvents)) {
                view.node.addComponent(BlockInputEvents);
            }

            if (fresh) {
                view.onCreate?.();
            }
            view.onOpen?.(params);
            view.settleLayout?.();
            this.assertRouteActive(route);
            this.assertOwnerActive(route.id, ownerScope);

            instance = {
                route: route as UIRoute<unknown, unknown>,
                view: view as UIView<unknown>,
                scope,
                handle: handle as ManagedUIHandle<unknown>,
                renderMount,
                order,
                ownerCount: 1,
            };
            mutableInstance = instance;

            this.blurTop();
            this.attachInstance(instance);
            committed = true;
            view.onFocus?.();
            this.assertOwnerActive(route.id, ownerScope);
            return ownerScope.own(
                this.createOwnerHandle(instance, handle),
            );
        } catch (error: unknown) {
            if (committed && instance) {
                this.detachInstance(instance);
            }
            this.disposeMount(view, renderMount);
            scope.dispose();
            instance?.handle.finish(undefined);
            if (committed) {
                this.focusTopSafely();
            }
            throw error;
        }
    }

    private reuseSingleton<TParams, TResult>(
        instance: UIInstance,
        params: TParams,
        ownerScope: LifetimeScope,
    ): UIHandle<TResult> {
        instance.view.onRefresh?.(params);
        instance.view.settleLayout?.();
        this.focus(instance);
        instance.ownerCount += 1;
        return ownerScope.own(
            this.createOwnerHandle(
                instance,
                instance.handle as ManagedUIHandle<TResult>,
            ),
        );
    }

    private createOwnerHandle<TResult>(
        instance: UIInstance,
        shared: ManagedUIHandle<TResult>,
    ): UIHandle<TResult> {
        if (instance.route.mode !== 'singleton') {
            return shared;
        }
        return new SingletonOwnerHandle(shared, () => {
            this.releaseSingletonOwner(instance);
        });
    }

    private releaseSingletonOwner(instance: UIInstance): void {
        if (instance.handle.disposed) {
            return;
        }
        instance.ownerCount = Math.max(0, instance.ownerCount - 1);
        if (instance.ownerCount === 0) {
            this.closeInstance(instance, undefined);
        }
    }

    private closeInstance(instance: UIInstance, result: unknown): void {
        if (instance.handle.disposed) {
            return;
        }
        instance.ownerCount = 0;

        this.invokeHookSafely(
            `UI route "${instance.route.id}" onBlur failed.`,
            () => instance.view.onBlur?.(),
        );
        this.invokeHookSafely(
            `UI route "${instance.route.id}" onClose failed.`,
            () => instance.view.onClose?.(),
        );
        this.detachInstance(instance);

        const canCache = !this._disposed
            && this.routes.get(instance.route.id) === instance.route
            && instance.route.cache === 'instance'
            && instance.route.mode === 'singleton'
            && this.disposeMount(
                instance.view,
                instance.renderMount,
                true,
            );
        if (canCache) {
            this.cachedViews.set(instance.route.id, {
                route: instance.route,
                view: instance.view,
                scope: instance.scope,
            });
        } else {
            this.disposeMount(instance.view, instance.renderMount);
            instance.scope.dispose();
        }
        instance.handle.finish(result);
        if (!this._disposed) {
            this.focusTopSafely();
        }
    }

    private attachInstance(instance: UIInstance): void {
        const routeInstances = this.instances.get(instance.route.id) ?? [];
        routeInstances.push(instance);
        this.instances.set(instance.route.id, routeInstances);
        this.stack.push(instance);
    }

    private detachInstance(instance: UIInstance): void {
        const stackIndex = this.stack.indexOf(instance);
        if (stackIndex >= 0) {
            this.stack.splice(stackIndex, 1);
        }

        const routeInstances = this.instances.get(instance.route.id);
        if (!routeInstances) {
            return;
        }
        const routeIndex = routeInstances.indexOf(instance);
        if (routeIndex >= 0) {
            routeInstances.splice(routeIndex, 1);
        }
        if (routeInstances.length === 0) {
            this.instances.delete(instance.route.id);
        }
    }

    private focus(instance: UIInstance): void {
        const index = this.stack.indexOf(instance);
        if (index < 0 || index === this.stack.length - 1) {
            return;
        }
        this.blurTop();
        this.stack.splice(index, 1);
        this.stack.push(instance);
        if (instance.view.bringToFront) {
            instance.view.bringToFront();
        } else {
            instance.renderMount?.bringToFront();
        }
        this.invokeHookSafely(
            `UI route "${instance.route.id}" onFocus failed.`,
            () => instance.view.onFocus?.(),
        );
    }

    private setInstanceOrder(instance: UIInstance, order: number): void {
        const normalized = normalizeUIOrder(order);
        if (instance.order === normalized) {
            return;
        }
        instance.view.setOrder?.(normalized);
        instance.renderMount?.setOrder(normalized);
        instance.order = normalized;
    }

    private blurTop(): void {
        const top = this.stack[this.stack.length - 1];
        if (!top) {
            return;
        }
        this.invokeHookSafely(
            `UI route "${top.route.id}" onBlur failed.`,
            () => top.view.onBlur?.(),
        );
    }

    private focusTopSafely(): void {
        const top = this.stack[this.stack.length - 1];
        if (!top) {
            return;
        }
        this.invokeHookSafely(
            `UI route "${top.route.id}" onFocus failed.`,
            () => top.view.onFocus?.(),
        );
    }

    /**
     * Returns whether the view is safely detached and can be cached.
     */
    private disposeMount(
        view: UIView<unknown> | undefined,
        renderMount: UIRenderMount | undefined,
        forCache = false,
    ): boolean {
        let cacheable = true;
        if (renderMount) {
            try {
                renderMount.dispose();
            } catch (error: unknown) {
                cacheable = false;
                this.onError('Failed to dispose native UI render mount.', error);
            }
        }
        if (view?.mount) {
            if (!view.unmount) {
                cacheable = false;
                if (forCache) {
                    this.onError(
                        'A cached UI backend implements mount() without unmount().',
                        new Error('Cached UI view cannot be detached safely.'),
                    );
                }
            } else {
                try {
                    view.unmount();
                } catch (error: unknown) {
                    cacheable = false;
                    this.onError('Failed to unmount UI view.', error);
                }
            }
        }
        return cacheable;
    }

    private destroyView(view: UIView<unknown>): void {
        let disposeError: unknown;
        try {
            view.dispose?.();
        } catch (error: unknown) {
            disposeError = error;
        } finally {
            if (view.node.isValid) {
                view.node.destroy();
            }
        }
        if (disposeError !== undefined) {
            throw disposeError;
        }
    }

    private invokeHookSafely(message: string, action: () => void): void {
        try {
            action();
        } catch (error: unknown) {
            this.onError(message, error);
        }
    }

    private clearPendingSingleton(
        routeId: string,
        operation: Promise<void>,
    ): void {
        if (this.pendingSingletons.get(routeId) === operation) {
            this.pendingSingletons.delete(routeId);
        }
    }

    private assertOwnerActive(
        routeId: string,
        ownerScope: LifetimeScope,
    ): void {
        if (ownerScope.disposed) {
            throw new Error(`UI open for "${routeId}" was cancelled by its owner.`);
        }
    }

    private assertRouteActive(route: UIRoute<unknown, unknown>): void {
        if (this.routes.get(route.id) !== route) {
            throw new Error(
                `UI route "${route.id}" was unregistered while opening.`,
            );
        }
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('UIService is disposed.');
        }
    }
}
