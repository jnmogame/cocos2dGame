import { Node } from 'cc';
import type { GComponent } from 'fairygui-cc';
import { DisposableAction, IDisposable } from '../../core/lifecycle/Disposable';
import { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import { Logger } from '../../core/logging/Logger';
import { UILayer } from '../../core/ui/UIContracts';
import {
    FairyUIView,
    FairyViewLayout,
    IFairyGUIService,
} from './FairyGUIService';
import { defineFairyPackage } from './FairyPackageService';
import {
    FairyScreen,
    FairyScreenIndex,
    fairyScreenIndexKey,
} from './FairyScreen';

export interface FairySceneNodeConfig {
    readonly bundle: string;
    readonly packageId: string;
    readonly packagePath: string;
    readonly componentName: string;
    readonly layer: UILayer;
    readonly order: number;
    readonly layout: FairyViewLayout;
    readonly modal: boolean;
}

export interface FairySceneBindingSource {
    readonly node: Node;
    getFairySceneConfig(): FairySceneNodeConfig;
    reportFairySceneError(error: unknown): void;
    setFairySceneView(
        component?: GComponent,
        scope?: LifetimeScope,
    ): void;
}

export interface FairySceneBinding extends IDisposable {
    activate(): void;
    /**
     * Applies the authored Cocos node transform to a designed-layout Fairy
     * view. Call after external layout changes; transform changes sync
     * automatically through Node events.
     */
    sync(): void;
}

export interface IFairySceneRuntime {
    bind(source: FairySceneBindingSource): Promise<FairySceneBinding>;
}

interface PendingRegistration {
    generation: number;
    binding?: FairySceneBinding;
}

/**
 * A narrow composition-root bridge for Scene-authored components.
 *
 * Cocos constructs components itself, so constructor injection is unavailable.
 * This registry delays binding until AppContext installs the application-owned
 * runtime and never exposes AppContext or a service locator to game code.
 */
export class FairySceneRuntimeRegistry {
    private static runtime?: IFairySceneRuntime;
    private static readonly registrations =
        new Map<FairySceneBindingSource, PendingRegistration>();

    public static install(runtime: IFairySceneRuntime): IDisposable {
        if (this.runtime && this.runtime !== runtime) {
            throw new Error('A FairyScene runtime is already installed.');
        }
        this.runtime = runtime;
        for (const source of this.registrations.keys()) {
            this.connect(source);
        }
        return new DisposableAction(() => {
            if (this.runtime !== runtime) {
                return;
            }
            this.runtime = undefined;
            for (const registration of this.registrations.values()) {
                registration.generation += 1;
                registration.binding?.dispose();
                registration.binding = undefined;
            }
        });
    }

    public static register(source: FairySceneBindingSource): IDisposable {
        if (this.registrations.has(source)) {
            throw new Error('FairySceneNode is already registered.');
        }
        this.registrations.set(source, { generation: 0 });
        this.connect(source);
        return new DisposableAction(() => {
            const registration = this.registrations.get(source);
            if (!registration) {
                return;
            }
            this.registrations.delete(source);
            registration.generation += 1;
            registration.binding?.dispose();
        });
    }

    public static sync(source: FairySceneBindingSource): void {
        try {
            this.registrations.get(source)?.binding?.sync();
        } catch (error: unknown) {
            this.reportSafely(source, error);
        }
    }

    private static connect(source: FairySceneBindingSource): void {
        const runtime = this.runtime;
        const registration = this.registrations.get(source);
        if (!runtime || !registration || registration.binding) {
            return;
        }
        const generation = ++registration.generation;
        void runtime.bind(source)
            .then((binding) => {
                const current = this.registrations.get(source);
                if (!current
                    || current !== registration
                    || current.generation !== generation
                    || this.runtime !== runtime) {
                    binding.dispose();
                    return;
                }
                current.binding = binding;
                try {
                    binding.activate();
                    binding.sync();
                } catch (error: unknown) {
                    current.binding = undefined;
                    binding.dispose();
                    this.reportSafely(source, error);
                }
            })
            .catch((error: unknown) => {
                const current = this.registrations.get(source);
                if (current === registration
                    && current.generation === generation) {
                    this.reportSafely(source, error);
                }
            });
    }

    private static reportSafely(
        source: FairySceneBindingSource,
        error: unknown,
    ): void {
        try {
            source.reportFairySceneError(error);
        } catch (reportError: unknown) {
            try {
                console.error(
                    'FairySceneNode error reporter failed.',
                    reportError,
                );
            } catch {
                // Reporting failures must not create unhandled promises.
            }
        }
    }
}

/**
 * Application-owned adapter. Package loading, dependency closure and release
 * are delegated to FairyGUIService/FairyPackageService/AssetService.
 */
export class FairySceneRuntime implements IFairySceneRuntime {
    public constructor(
        private readonly fairy: IFairyGUIService,
        private readonly logger: Logger,
        private readonly screens: FairyScreenIndex = {},
    ) {}

    public async bind(
        source: FairySceneBindingSource,
    ): Promise<FairySceneBinding> {
        const config = source.getFairySceneConfig();
        this.validate(config);
        const screen = this.resolveScreen(config);
        const scope = new LifetimeScope(
            `fairy-scene:${source.node.uuid}`,
            (_, error) => this.logger.error(
                `Failed to dispose FairySceneNode "${source.node.name}".`,
                error,
            ),
        );

        try {
            const view = await this.fairy.createView(
                screen?.package ?? defineFairyPackage({
                    id: `fairy:scene:${config.packageId
                        || `${config.bundle}:${config.packagePath}`}`,
                    bundle: config.bundle,
                    path: config.packagePath,
                }),
                config.componentName,
                scope,
                {
                    layout: config.layout,
                    userClass: screen?.componentClass,
                    beforeCreate: screen?.bind,
                },
            );
            scope.own(view);
            view.mount({
                layer: config.layer,
                order: config.order,
                modal: config.modal,
            });
            view.settleLayout();
            return new RuntimeFairySceneBinding(
                scope,
                view,
                source.node,
                config.layout,
                source,
            );
        } catch (error: unknown) {
            scope.dispose();
            throw error;
        }
    }

    private resolveScreen(
        config: FairySceneNodeConfig,
    ): FairyScreen | undefined {
        if (!config.packageId) {
            return undefined;
        }
        const screen = this.screens[fairyScreenIndexKey(
            config.packageId,
            config.componentName,
        )];
        if (screen && (
            screen.package.path !== config.packagePath
            || screen.package.bundle !== config.bundle
        )) {
            throw new Error(
                `Generated FairyGUI screen "${screen.packageName}/`
                + `${screen.componentName}" does not match Scene package `
                + `"${config.bundle}:${config.packagePath}".`,
            );
        }
        return screen;
    }

    private validate(config: FairySceneNodeConfig): void {
        if (!config.bundle.trim()) {
            throw new Error('FairySceneNode has no Asset Bundle.');
        }
        if (!config.packagePath.trim()) {
            throw new Error(
                'FairySceneNode has no package. Select a FairyGUI .bin asset.',
            );
        }
        if (!config.componentName.trim()) {
            throw new Error('FairySceneNode has no FairyGUI Component.');
        }
    }
}

class RuntimeFairySceneBinding implements FairySceneBinding {
    private _disposed = false;
    private activated = false;
    private listening = false;

    public constructor(
        private readonly scope: LifetimeScope,
        private readonly view: FairyUIView<unknown>,
        private readonly sceneNode: Node,
        private readonly layout: FairyViewLayout,
        private readonly source: FairySceneBindingSource,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public activate(): void {
        if (this._disposed || this.activated) {
            return;
        }
        this.activated = true;
        this.source.setFairySceneView(this.view.component, this.scope);
        this.bindTransformListeners();
        this.sync();
    }

    public sync(): void {
        if (!this._disposed
            && this.layout === 'designed'
            && this.sceneNode.isValid) {
            this.view.syncSceneNode(this.sceneNode);
        }
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.unbindTransformListeners();
        if (this.activated) {
            this.source.setFairySceneView();
            this.activated = false;
        }
        this.scope.dispose();
    }

    private bindTransformListeners(): void {
        if (this.listening
            || this.layout !== 'designed'
            || !this.sceneNode.isValid) {
            return;
        }
        this.listening = true;
        this.sceneNode.on(
            Node.EventType.TRANSFORM_CHANGED,
            this.handleTransformChanged,
            this,
        );
        this.sceneNode.on(
            Node.EventType.PARENT_CHANGED,
            this.handleTransformChanged,
            this,
        );
    }

    private unbindTransformListeners(): void {
        if (!this.listening) {
            return;
        }
        this.listening = false;
        if (this.sceneNode.isValid) {
            this.sceneNode.off(
                Node.EventType.TRANSFORM_CHANGED,
                this.handleTransformChanged,
                this,
            );
            this.sceneNode.off(
                Node.EventType.PARENT_CHANGED,
                this.handleTransformChanged,
                this,
            );
        }
    }

    private readonly handleTransformChanged = (): void => {
        this.sync();
    };
}
