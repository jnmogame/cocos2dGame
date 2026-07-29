import { Node } from 'cc';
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
    UILayer,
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

interface MountedFairyView {
    readonly layer: GComponent;
    readonly container: GComponent;
    readonly content: GComponent;
    readonly layout: FairyViewLayout;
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

export interface IFairyGUIService extends IDisposable {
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
    private readonly layers = new Map<UILayer, GComponent>();
    private readonly mountedViews = new Map<GComponent, MountedFairyView>();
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
        this.mountedViews.clear();
        this.layers.clear();
        this.root?.dispose();
        this.root = undefined;
        this.activeViews = 0;
        this.packages.dispose();
    }

    public mount(
        layerName: UILayer,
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

        // FairyGUI is the primary backend once a Fairy view is opened. Moving
        // GRoot to the top also supports gradual migration from native views.
        const siblingCount = this.uiRoot.children.length;
        root.node.setSiblingIndex(Math.max(0, siblingCount - 1));

        layer.addChild(container);
        container.setSize(layer.width, layer.height);
        container.addRelation(layer, RelationType.Size);
        container.opaque = modal;
        if (layout === 'full-screen') {
            content.addRelation(container, RelationType.Size);
        } else if (layout === 'center') {
            content.addRelation(container, RelationType.Center_Center);
            content.addRelation(container, RelationType.Middle_Middle);
        }

        const mounted: MountedFairyView = {
            layer,
            container,
            content,
            layout,
        };
        this.mountedViews.set(container, mounted);
        this.applyViewLayout(mounted, this.screen.current);

        this.activeViews += 1;
    }

    public unmount(container: GComponent): void {
        this.mountedViews.delete(container);
        if (container.parent) {
            container.removeFromParent();
            this.activeViews = Math.max(0, this.activeViews - 1);
        }
    }

    public bringToFront(container: GComponent): void {
        const parent = container.parent;
        if (parent) {
            parent.setChildIndex(container, Math.max(0, parent.numChildren - 1));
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
            this.layers.set(layerName, layer);
        }
    }

    private refreshLayouts(snapshot: ScreenSnapshot): void {
        const root = this.root;
        if (!root) {
            return;
        }

        root.onWinResize();
        for (const layer of this.layers.values()) {
            layer.setSize(root.width, root.height);
        }
        for (const mounted of this.mountedViews.values()) {
            mounted.container.setSize(
                mounted.layer.width,
                mounted.layer.height,
            );
            this.applyViewLayout(mounted, snapshot);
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
                break;
        }
    }

    private tryGetRoot(): GRoot | undefined {
        try {
            return GRoot.inst;
        } catch {
            return undefined;
        }
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('FairyGUIService is disposed.');
        }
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
            this.container,
            this.component,
            this.layout,
            host.modal,
        );
        this.mounted = true;
    }

    public bringToFront(): void {
        this.service.bringToFront(this.container);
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
        if (this.mounted) {
            this.service.unmount(this.container);
            this.mounted = false;
        }
        this.container.dispose();
    }
}
