import { Node, UITransform, Vec3 } from 'cc';
import {
    GComponent,
    GRoot,
    RelationType,
    UIConfig,
    UIPackage,
} from 'fairygui-cc';
import { IAssetService } from '../../core/assets/AssetTypes';
import { IDisposable } from '../../core/lifecycle/Disposable';
import { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import { Logger } from '../../core/logging/Logger';
import type {
    IScreenAdapter,
    ScreenSnapshot,
} from '../../core/screen/ScreenAdapter';
import {
    IUIRenderBridge,
    normalizeUIOrder,
    UILayer,
    UIRenderMount,
    UIRenderPlacement,
    UIView,
    UIViewHost,
} from '../../core/ui/UIContracts';
import {
    FairyPackageDefinition,
    FairyPackageHandle,
    FairyPackageLoadOptions,
    FairyPackageService,
    FairyPackageStats,
} from './FairyPackageService';

export type FairyViewLayout =
    | 'full-screen'
    | 'safe-area'
    | 'center'
    | 'designed';

interface FairyLayerRecord {
    readonly layer: GComponent;
    readonly buckets: Map<number, GComponent>;
}

interface MountedFairyView {
    readonly layer: FairyLayerRecord;
    readonly container: GComponent;
    readonly content: GComponent;
    readonly layout: FairyViewLayout;
    readonly designedX: number;
    readonly designedY: number;
    readonly designedScaleX: number;
    readonly designedScaleY: number;
    readonly designedRotation: number;
    sceneNode?: Node;
    bucket: GComponent;
    order: number;
}

interface MountedNativeView {
    readonly layer: FairyLayerRecord;
    readonly wrapper: GComponent;
    readonly node: Node;
    readonly layerObserver: NativeLayerObserver;
    bucket: GComponent;
    order: number;
}

export interface FairyViewHooks<
    TParams,
    TComponent extends GComponent,
> {
    readonly onCreate?: (
        component: TComponent,
        scope: LifetimeScope,
    ) => void;
    readonly onOpen?: (component: TComponent, params: TParams) => void;
    readonly onRefresh?: (component: TComponent, params: TParams) => void;
    readonly onFocus?: (component: TComponent) => void;
    readonly onBlur?: (component: TComponent) => void;
    readonly onClose?: (component: TComponent) => void;
}

export interface FairyViewOptions<
    TParams,
    TComponent extends GComponent,
> extends FairyPackageLoadOptions {
    readonly layout?: FairyViewLayout;
    readonly userClass?: new () => TComponent;
    /**
     * Generated binder/extension registration must run before createObject.
     */
    readonly beforeCreate?: (pkg: UIPackage) => void;
    readonly hooks?: FairyViewHooks<TParams, TComponent>;
}

export interface FairyGUIStats extends FairyPackageStats {
    readonly initialized: boolean;
    readonly views: number;
}

export interface IFairyGUIService extends IDisposable, IUIRenderBridge {
    initialize(): void;
    acquirePackage(
        definition: FairyPackageDefinition,
        scope: LifetimeScope,
        options?: FairyPackageLoadOptions,
    ): Promise<FairyPackageHandle>;
    createView<
        TParams,
        TComponent extends GComponent = GComponent,
    >(
        definition: FairyPackageDefinition,
        componentName: string,
        scope: LifetimeScope,
        options?: FairyViewOptions<TParams, TComponent>,
    ): Promise<FairyUIView<TParams, TComponent>>;
    stats(): FairyGUIStats;
}

/**
 * FairyGUI presentation adapter. UIService remains responsible for routes,
 * modal behavior and focus; this service owns GRoot, Fairy layers and packages.
 */
export class FairyGUIService implements IFairyGUIService {
    private readonly packages: FairyPackageService;
    private readonly layers = new Map<UILayer, FairyLayerRecord>();
    private readonly mountedViews = new Map<GComponent, MountedFairyView>();
    private readonly mountedNativeViews = new Map<GComponent, MountedNativeView>();
    private readonly screenSubscription: IDisposable;
    private root?: GRoot;
    private activeViews = 0;
    private _disposed = false;

    public constructor(
        private readonly canvasRoot: Node,
        private readonly uiRoot: Node,
        assets: IAssetService,
        private readonly screen: IScreenAdapter,
        logger: Logger,
    ) {
        this.packages = new FairyPackageService(assets, logger);
        this.screenSubscription = screen.onChanged(
            (snapshot) => this.refreshLayouts(snapshot),
            undefined,
            false,
        );
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public initialize(): void {
        this.assertActive();
        if (this.root) {
            return;
        }
        if (!this.canvasRoot.isValid || !this.uiRoot.isValid) {
            throw new Error('Cannot initialize FairyGUI with invalid UI roots.');
        }
        if (this.uiRoot.parent !== this.canvasRoot) {
            throw new Error('FairyGUI UIRoot must be a child of the persistent Canvas.');
        }

        const existing = this.tryGetRoot();
        if (existing) {
            throw new Error(
                'GRoot was initialized outside FairyGUIService. '
                + 'The application must have exactly one FairyGUI root owner.',
            );
        }

        UIConfig.defaultUILayer = this.uiRoot.layer;
        const root = GRoot.create();
        try {
            root.node.setParent(this.uiRoot);
            root.onWinResize();
            this.root = root;
            this.createLayers(root);
        } catch (error: unknown) {
            root.dispose();
            throw error;
        }
    }

    public acquirePackage(
        definition: FairyPackageDefinition,
        scope: LifetimeScope,
        options?: FairyPackageLoadOptions,
    ): Promise<FairyPackageHandle> {
        return this.packages.acquire(definition, scope, options);
    }

    public async createView<
        TParams,
        TComponent extends GComponent = GComponent,
    >(
        definition: FairyPackageDefinition,
        componentName: string,
        scope: LifetimeScope,
        options: FairyViewOptions<TParams, TComponent> = {},
    ): Promise<FairyUIView<TParams, TComponent>> {
        this.assertActive();
        const packageHandle = await this.acquirePackage(
            definition,
            scope,
            options,
        );

        try {
            options.beforeCreate?.(packageHandle.pkg);
            const object = packageHandle.pkg.createObject(
                componentName,
                options.userClass,
            );
            if (!(object instanceof GComponent)) {
                object?.dispose();
                throw new Error(
                    `FairyGUI object "${definition.id}/${componentName}" `
                    + 'does not exist or is not a GComponent.',
                );
            }

            this.initialize();
            return new FairyUIView(
                this,
                object as TComponent,
                scope,
                options.layout ?? 'full-screen',
                options.hooks,
            );
        } catch (error: unknown) {
            packageHandle.dispose();
            throw error;
        }
    }

    public stats(): FairyGUIStats {
        return {
            ...this.packages.stats(),
            initialized: this.root !== undefined,
            views: this.activeViews,
        };
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;

        this.screenSubscription.dispose();
        for (const wrapper of Array.from(this.mountedNativeViews.keys())) {
            this.unmountNative(wrapper);
        }
        this.mountedViews.clear();
        this.layers.clear();
        this.root?.dispose();
        this.root = undefined;
        this.activeViews = 0;
        this.packages.dispose();
    }

    public mount(
        layerName: UILayer,
        order: number,
        container: GComponent,
        content: GComponent,
        layout: FairyViewLayout,
        modal: boolean,
    ): void {
        this.initialize();
        const root = this.root;
        const layer = this.layers.get(layerName);
        if (!root || !layer) {
            throw new Error(`FairyGUI layer "${layerName}" is unavailable.`);
        }

        const normalizedOrder = normalizeUIOrder(order);
        const bucket = this.getOrCreateBucket(layer, normalizedOrder);
        bucket.addChild(container);
        container.setSize(bucket.width, bucket.height);
        container.addRelation(bucket, RelationType.Size);
        container.opaque = modal;
        if (layout === 'full-screen') {
            content.addRelation(container, RelationType.Size);
        } else if (layout === 'center') {
            content.addRelation(container, RelationType.Center_Center);
            content.addRelation(container, RelationType.Middle_Middle);
        }

        const mounted: MountedFairyView = {
            layer,
            bucket,
            container,
            content,
            layout,
            designedX: content.x,
            designedY: content.y,
            designedScaleX: content.scaleX,
            designedScaleY: content.scaleY,
            designedRotation: content.rotation,
            order: normalizedOrder,
        };
        this.mountedViews.set(container, mounted);
        this.applyViewLayout(mounted, this.screen.current);

        this.activeViews += 1;
    }

    public unmount(container: GComponent): void {
        const mounted = this.mountedViews.get(container);
        this.mountedViews.delete(container);
        if (container.parent) {
            container.removeFromParent();
            this.activeViews = Math.max(0, this.activeViews - 1);
        }
        if (mounted) {
            container.removeRelation(mounted.bucket, RelationType.Size);
            this.removeBucketIfEmpty(mounted.layer, mounted.order);
        }
    }

    public bringToFront(container: GComponent): void {
        const parent = container.parent;
        if (parent) {
            parent.setChildIndex(container, Math.max(0, parent.numChildren - 1));
        }
    }

    public setViewOrder(container: GComponent, order: number): void {
        const mounted = this.mountedViews.get(container);
        if (!mounted) {
            throw new Error(`FairyGUI view "${container.name}" is not mounted.`);
        }
        const normalizedOrder = normalizeUIOrder(order);
        if (mounted.order === normalizedOrder) {
            return;
        }

        const oldBucket = mounted.bucket;
        container.removeRelation(oldBucket, RelationType.Size);
        container.removeFromParent();
        const bucket = this.getOrCreateBucket(mounted.layer, normalizedOrder);
        bucket.addChild(container);
        container.setSize(bucket.width, bucket.height);
        container.addRelation(bucket, RelationType.Size);
        mounted.bucket = bucket;
        const oldOrder = mounted.order;
        mounted.order = normalizedOrder;
        this.removeBucketIfEmpty(mounted.layer, oldOrder);
    }

    public syncSceneNode(container: GComponent, sceneNode: Node): void {
        const mounted = this.mountedViews.get(container);
        if (!mounted) {
            throw new Error(`FairyGUI view "${container.name}" is not mounted.`);
        }
        mounted.sceneNode = sceneNode;
        this.applyViewLayout(mounted, this.screen.current);
    }

    public mountNative(
        node: Node,
        placement: UIRenderPlacement,
    ): UIRenderMount {
        this.initialize();
        if (!node.isValid) {
            throw new Error(`Cannot mount invalid native node "${placement.name}".`);
        }
        const layer = this.layers.get(placement.layer);
        if (!layer) {
            throw new Error(`FairyGUI layer "${placement.layer}" is unavailable.`);
        }
        const order = normalizeUIOrder(placement.order);
        const bucket = this.getOrCreateBucket(layer, order);
        const wrapper = new GComponent();
        wrapper.name = `NativeBridge:${placement.name}`;
        wrapper.opaque = placement.modal;
        wrapper.setSize(bucket.width, bucket.height);
        wrapper.addRelation(bucket, RelationType.Size);
        bucket.addChild(wrapper);

        node.setParent(wrapper.displayListContainer);
        const layerObserver = new NativeLayerObserver(
            node,
            this.uiRoot.layer,
        );
        this.layoutNativeNode(node, wrapper);
        this.mountedNativeViews.set(wrapper, {
            layer,
            bucket,
            wrapper,
            node,
            layerObserver,
            order,
        });
        return new FairyNativeRenderMount(this, wrapper, node, order);
    }

    public unmountNative(wrapper: GComponent): void {
        const mounted = this.mountedNativeViews.get(wrapper);
        if (!mounted) {
            return;
        }
        this.mountedNativeViews.delete(wrapper);
        mounted.layerObserver.dispose();
        wrapper.removeRelation(mounted.bucket, RelationType.Size);
        wrapper.removeFromParent();
        if (mounted.node.isValid
            && mounted.node.parent === wrapper.displayListContainer) {
            mounted.node.removeFromParent();
        }
        wrapper.dispose();
        this.removeBucketIfEmpty(mounted.layer, mounted.order);
    }

    public setNativeOrder(wrapper: GComponent, order: number): void {
        const mounted = this.mountedNativeViews.get(wrapper);
        if (!mounted) {
            throw new Error(`Native bridge "${wrapper.name}" is not mounted.`);
        }
        const normalizedOrder = normalizeUIOrder(order);
        if (mounted.order === normalizedOrder) {
            return;
        }

        const oldBucket = mounted.bucket;
        wrapper.removeRelation(oldBucket, RelationType.Size);
        wrapper.removeFromParent();
        const bucket = this.getOrCreateBucket(mounted.layer, normalizedOrder);
        bucket.addChild(wrapper);
        wrapper.setSize(bucket.width, bucket.height);
        wrapper.addRelation(bucket, RelationType.Size);
        this.layoutNativeNode(mounted.node, wrapper);
        mounted.bucket = bucket;
        const oldOrder = mounted.order;
        mounted.order = normalizedOrder;
        this.removeBucketIfEmpty(mounted.layer, oldOrder);
    }

    public bringNativeToFront(wrapper: GComponent): void {
        const parent = wrapper.parent;
        if (parent) {
            parent.setChildIndex(wrapper, Math.max(0, parent.numChildren - 1));
        }
    }

    private createLayers(root: GRoot): void {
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
            const layer = new GComponent();
            layer.name = `FairyLayer:${layerName}`;
            layer.opaque = false;
            layer.setSize(root.width, root.height);
            layer.addRelation(root, RelationType.Size);
            root.addChild(layer);
            this.layers.set(layerName, {
                layer,
                buckets: new Map<number, GComponent>(),
            });
        }
    }

    private refreshLayouts(snapshot: ScreenSnapshot): void {
        const root = this.root;
        if (!root) {
            return;
        }

        root.onWinResize();
        for (const layer of this.layers.values()) {
            layer.layer.setSize(root.width, root.height);
            for (const bucket of layer.buckets.values()) {
                bucket.setSize(layer.layer.width, layer.layer.height);
            }
        }
        for (const mounted of this.mountedViews.values()) {
            mounted.container.setSize(
                mounted.bucket.width,
                mounted.bucket.height,
            );
            this.applyViewLayout(mounted, snapshot);
        }
        for (const mounted of this.mountedNativeViews.values()) {
            mounted.wrapper.setSize(
                mounted.bucket.width,
                mounted.bucket.height,
            );
            this.layoutNativeNode(mounted.node, mounted.wrapper);
        }
    }

    private applyViewLayout(
        mounted: MountedFairyView,
        snapshot: ScreenSnapshot,
    ): void {
        const { container, content, layout } = mounted;
        switch (layout) {
            case 'full-screen':
                content.setPosition(0, 0);
                content.setSize(container.width, container.height);
                break;
            case 'safe-area': {
                const safe = snapshot.safeAreaTopLeft;
                content.setPosition(safe.x, safe.y);
                content.setSize(safe.width, safe.height);
                break;
            }
            case 'center':
                content.setPosition(
                    (container.width - content.width) / 2,
                    (container.height - content.height) / 2,
                );
                break;
            case 'designed':
                this.applySceneNodeTransform(mounted);
                break;
        }
    }

    private applySceneNodeTransform(mounted: MountedFairyView): void {
        const sceneNode = mounted.sceneNode;
        if (!sceneNode?.isValid) {
            return;
        }
        const rootTransform = this.uiRoot.getComponent(UITransform);
        if (!rootTransform) {
            return;
        }

        const worldPosition = sceneNode.getWorldPosition(new Vec3());
        const localPosition = rootTransform.convertToNodeSpaceAR(worldPosition);
        mounted.content.setPosition(
            mounted.container.width / 2 + localPosition.x + mounted.designedX,
            mounted.container.height / 2 - localPosition.y + mounted.designedY,
        );

        const worldScale = sceneNode.getWorldScale(new Vec3());
        const rootScale = this.uiRoot.getWorldScale(new Vec3());
        mounted.content.setScale(
            mounted.designedScaleX * worldScale.x / (rootScale.x || 1),
            mounted.designedScaleY * worldScale.y / (rootScale.y || 1),
        );
        mounted.content.rotation = (
            mounted.designedRotation - sceneNode.eulerAngles.z
        );
    }

    private tryGetRoot(): GRoot | undefined {
        try {
            return GRoot.inst;
        } catch {
            return undefined;
        }
    }

    private getOrCreateBucket(
        record: FairyLayerRecord,
        order: number,
    ): GComponent {
        const existing = record.buckets.get(order);
        if (existing) {
            return existing;
        }

        const bucket = new GComponent();
        bucket.name = `Order:${order}`;
        bucket.opaque = false;
        bucket.setSize(record.layer.width, record.layer.height);
        bucket.addRelation(record.layer, RelationType.Size);
        record.layer.addChild(bucket);
        record.buckets.set(order, bucket);
        this.sortBuckets(record);
        return bucket;
    }

    private removeBucketIfEmpty(
        record: FairyLayerRecord,
        order: number,
    ): void {
        const bucket = record.buckets.get(order);
        if (!bucket || bucket.numChildren > 0) {
            return;
        }
        record.buckets.delete(order);
        bucket.removeRelation(record.layer, RelationType.Size);
        bucket.removeFromParent();
        bucket.dispose();
    }

    private sortBuckets(record: FairyLayerRecord): void {
        const sorted = Array.from(record.buckets.entries())
            .sort(([left], [right]) => left - right);
        for (let index = 0; index < sorted.length; index += 1) {
            record.layer.setChildIndex(sorted[index][1], index);
        }
    }

    private layoutNativeNode(node: Node, wrapper: GComponent): void {
        if (node.isValid) {
            node.setPosition(wrapper.width / 2, -wrapper.height / 2, 0);
        }
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('FairyGUIService is disposed.');
        }
    }
}

/**
 * Keeps every current and future descendant of a mounted Creator subtree on
 * the shared UI layer. Listening on every descendant handles runtime children
 * added below the root, not just direct children.
 */
class NativeLayerObserver implements IDisposable {
    private readonly listeners = new Map<Node, (child: Node) => void>();
    private _disposed = false;

    public constructor(root: Node, private readonly layer: number) {
        this.observe(root);
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        for (const [node, listener] of this.listeners) {
            if (node.isValid) {
                node.off(Node.EventType.CHILD_ADDED, listener);
            }
        }
        this.listeners.clear();
    }

    private observe(node: Node): void {
        if (this._disposed || !node.isValid) {
            return;
        }
        node.layer = this.layer;
        if (!this.listeners.has(node)) {
            const listener = (child: Node) => this.observe(child);
            this.listeners.set(node, listener);
            node.on(Node.EventType.CHILD_ADDED, listener);
        }
        for (const child of node.children) {
            this.observe(child);
        }
    }
}

class FairyNativeRenderMount implements UIRenderMount {
    private _disposed = false;

    public constructor(
        private readonly service: FairyGUIService,
        private readonly wrapper: GComponent,
        public readonly node: Node,
        private currentOrder: number,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public get order(): number {
        return this.currentOrder;
    }

    public bringToFront(): void {
        if (!this._disposed) {
            this.service.bringNativeToFront(this.wrapper);
        }
    }

    public setOrder(order: number): void {
        if (!this._disposed) {
            this.service.setNativeOrder(this.wrapper, order);
            this.currentOrder = normalizeUIOrder(order);
        }
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.service.unmountNative(this.wrapper);
    }
}

export class FairyUIView<
    TParams,
    TComponent extends GComponent = GComponent,
> implements UIView<TParams> {
    public readonly node: Node;
    /**
     * FairyGUI's InputProcessor lives on GRoot and requires events to bubble
     * through this container. The container's opaque flag handles modal input.
     */
    public readonly handlesModalInput = true;
    private readonly container = new GComponent();
    private mounted = false;
    private _disposed = false;

    public constructor(
        private readonly service: FairyGUIService,
        public readonly component: TComponent,
        private readonly scope: LifetimeScope,
        private readonly layout: FairyViewLayout,
        private readonly hooks?: FairyViewHooks<TParams, TComponent>,
    ) {
        this.container.name = `FairyView:${component.name || component.resourceURL}`;
        this.container.opaque = false;
        this.container.addChild(component);
        this.node = this.container.node;
    }

    public mount(host: UIViewHost): void {
        if (this.mounted) {
            throw new Error(`FairyGUI view "${this.container.name}" is already mounted.`);
        }
        this.service.mount(
            host.layer,
            host.order,
            this.container,
            this.component,
            this.layout,
            host.modal,
        );
        this.mounted = true;
    }

    public unmount(): void {
        if (!this.mounted) {
            return;
        }
        this.service.unmount(this.container);
        this.mounted = false;
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public bringToFront(): void {
        this.service.bringToFront(this.container);
    }

    public setOrder(order: number): void {
        this.service.setViewOrder(this.container, order);
    }

    /**
     * Synchronizes a Scene-authored Cocos node to a designed-size FairyGUI
     * component. Full-screen, safe-area and center layouts ignore this anchor.
     */
    public syncSceneNode(sceneNode: Node): void {
        if (this.mounted && !this._disposed) {
            this.service.syncSceneNode(this.container, sceneNode);
        }
    }

    public onCreate(): void {
        this.hooks?.onCreate?.(this.component, this.scope);
    }

    public onOpen(params: TParams): void {
        this.hooks?.onOpen?.(this.component, params);
    }

    public onRefresh(params: TParams): void {
        this.hooks?.onRefresh?.(this.component, params);
    }

    public onFocus(): void {
        this.hooks?.onFocus?.(this.component);
    }

    public onBlur(): void {
        this.hooks?.onBlur?.(this.component);
    }

    public onClose(): void {
        this.hooks?.onClose?.(this.component);
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.unmount();
        this.container.dispose();
    }
}
