import {
    BlockInputEvents,
    Node,
    UITransform,
    Widget,
} from 'cc';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import {
    IUIService,
    UIHandle,
    UILayer,
    UIRoute,
    UIView,
} from './UIContracts';

interface UIInstance {
    readonly route: UIRoute<unknown, unknown>;
    readonly view: UIView<unknown>;
    readonly scope: LifetimeScope;
    readonly handle: ManagedUIHandle<unknown>;
}

class ManagedUIHandle<TResult> implements UIHandle<TResult> {
    public readonly result: Promise<TResult | undefined>;
    private resolveResult!: (result: TResult | undefined) => void;
    private _disposed = false;

    public constructor(
        public readonly routeId: string,
        private readonly requestClose: (result: TResult | undefined) => void,
    ) {
        this.result = new Promise<TResult | undefined>((resolve) => {
            this.resolveResult = resolve;
        });
    }

    public get disposed(): boolean {
        return this._disposed;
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
 * Route-based UI stack. Views know only their own nodes; navigation, layers and
 * lifetime are coordinated here.
 */
export class UIService implements IUIService {
    private readonly routes = new Map<string, UIRoute<unknown, unknown>>();
    private readonly layers = new Map<UILayer, Node>();
    private readonly instances = new Map<string, UIInstance[]>();
    private readonly stack: UIInstance[] = [];
    private readonly uiScope: LifetimeScope;
    private _disposed = false;

    public constructor(
        private readonly root: Node,
        appScope: LifetimeScope,
    ) {
        this.uiScope = appScope.createChild('ui');
        this.createLayers();
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public register<TParams, TResult>(route: UIRoute<TParams, TResult>): void {
        this.assertActive();
        if (this.routes.has(route.id)) {
            throw new Error(`UI route "${route.id}" is already registered.`);
        }
        this.routes.set(route.id, route as UIRoute<unknown, unknown>);
    }

    public async open<TParams, TResult>(
        routeId: string,
        params: TParams,
        ownerScope: LifetimeScope,
    ): Promise<UIHandle<TResult>> {
        this.assertActive();
        const route = this.routes.get(routeId) as UIRoute<TParams, TResult> | undefined;
        if (!route) {
            throw new Error(`UI route "${routeId}" is not registered.`);
        }

        const existing = this.instances.get(routeId)?.[0];
        if (route.mode === 'singleton' && existing) {
            existing.view.onRefresh?.(params as unknown);
            this.focus(existing);
            return existing.handle as ManagedUIHandle<TResult>;
        }

        const scope = this.uiScope.createChild(routeId);
        try {
            const view = await route.create(scope);
            scope.defer(() => this.destroyView(view));
            if (ownerScope.disposed || this._disposed) {
                scope.dispose();
                throw new Error(`UI open for "${routeId}" was cancelled by its owner.`);
            }

            const handle = new ManagedUIHandle<TResult>(
                route.id,
                (result) => this.closeInstance(instance, result),
            );
            const instance: UIInstance = {
                route: route as UIRoute<unknown, unknown>,
                view: view as UIView<unknown>,
                scope,
                handle: handle as ManagedUIHandle<unknown>,
            };

            const layer = this.layers.get(route.layer);
            if (!layer) {
                throw new Error(`UI layer "${route.layer}" does not exist.`);
            }

            if (view.mount) {
                view.mount({
                    layer: route.layer,
                    node: layer,
                    modal: route.modal ?? false,
                });
            } else {
                view.node.setParent(layer);
                this.setLayerRecursively(view.node, layer.layer);
            }
            if (route.modal
                && !view.handlesModalInput
                && !view.node.getComponent(BlockInputEvents)) {
                view.node.addComponent(BlockInputEvents);
            }

            this.blurTop();
            const routeInstances = this.instances.get(route.id) ?? [];
            routeInstances.push(instance);
            this.instances.set(route.id, routeInstances);
            this.stack.push(instance);

            view.onCreate?.();
            view.onOpen?.(params);
            view.onFocus?.();
            ownerScope.own(handle);
            return handle;
        } catch (error: unknown) {
            scope.dispose();
            throw error;
        }
    }

    public closeTop(result?: unknown): boolean {
        const top = this.stack[this.stack.length - 1];
        if (!top) {
            return false;
        }
        this.closeInstance(top, result);
        return true;
    }

    public closeRoute(routeId: string): void {
        const routeInstances = this.instances.get(routeId);
        if (!routeInstances) {
            return;
        }
        for (const instance of Array.from(routeInstances)) {
            this.closeInstance(instance, undefined);
        }
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;

        for (const instance of Array.from(this.stack).reverse()) {
            this.closeInstance(instance, undefined);
        }
        this.routes.clear();
        this.uiScope.dispose();
        for (const layer of this.layers.values()) {
            if (layer.isValid) {
                layer.destroy();
            }
        }
        this.layers.clear();
    }

    private closeInstance(instance: UIInstance, result: unknown): void {
        if (instance.handle.disposed) {
            return;
        }

        instance.view.onBlur?.();
        instance.view.onClose?.();

        const stackIndex = this.stack.indexOf(instance);
        if (stackIndex >= 0) {
            this.stack.splice(stackIndex, 1);
        }

        const routeInstances = this.instances.get(instance.route.id);
        if (routeInstances) {
            const routeIndex = routeInstances.indexOf(instance);
            if (routeIndex >= 0) {
                routeInstances.splice(routeIndex, 1);
            }
            if (routeInstances.length === 0) {
                this.instances.delete(instance.route.id);
            }
        }

        instance.scope.dispose();
        instance.handle.finish(result);
        this.stack[this.stack.length - 1]?.view.onFocus?.();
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
            const siblingCount = instance.view.node.parent?.children.length ?? 1;
            instance.view.node.setSiblingIndex(Math.max(0, siblingCount - 1));
        }
        instance.view.onFocus?.();
    }

    private blurTop(): void {
        this.stack[this.stack.length - 1]?.view.onBlur?.();
    }

    private createLayers(): void {
        const layerNames: readonly UILayer[] = [
            UILayer.Scene,
            UILayer.HUD,
            UILayer.Window,
            UILayer.Popup,
            UILayer.Guide,
            UILayer.Toast,
            UILayer.Loading,
            UILayer.System,
        ];
        for (const layerName of layerNames) {
            const layer = new Node(`UILayer:${layerName}`);
            layer.setParent(this.root);
            layer.layer = this.root.layer;
            layer.addComponent(UITransform);
            const widget = layer.addComponent(Widget);
            widget.isAlignTop = true;
            widget.isAlignBottom = true;
            widget.isAlignLeft = true;
            widget.isAlignRight = true;
            widget.top = 0;
            widget.bottom = 0;
            widget.left = 0;
            widget.right = 0;
            this.layers.set(layerName, layer);
        }
    }

    private setLayerRecursively(node: Node, layer: number): void {
        node.layer = layer;
        for (const child of node.children) {
            this.setLayerRecursively(child, layer);
        }
    }

    private destroyView(view: UIView<unknown>): void {
        view.dispose?.();
        if (view.node.isValid) {
            view.node.destroy();
        }
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('UIService is disposed.');
        }
    }
}
