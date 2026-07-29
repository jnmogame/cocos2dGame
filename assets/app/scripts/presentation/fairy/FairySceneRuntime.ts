import type { Node } from 'cc';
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
}

export interface FairySceneBinding extends IDisposable {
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
        this.registrations.get(source)?.binding?.sync();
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
                binding.sync();
            })
            .catch((error: unknown) => {
                const current = this.registrations.get(source);
                if (current === registration
                    && current.generation === generation) {
                    source.reportFairySceneError(error);
                }
            });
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
    ) {}

    public async bind(
        source: FairySceneBindingSource,
    ): Promise<FairySceneBinding> {
        const config = source.getFairySceneConfig();
        this.validate(config);
        const scope = new LifetimeScope(
            `fairy-scene:${source.node.uuid}`,
            (_, error) => this.logger.error(
                `Failed to dispose FairySceneNode "${source.node.name}".`,
                error,
            ),
        );

        try {
            const view = await this.fairy.createView(
                defineFairyPackage({
                    id: `fairy:scene:${config.packageId
                        || `${config.bundle}:${config.packagePath}`}`,
                    bundle: config.bundle,
                    path: config.packagePath,
                }),
                config.componentName,
                scope,
                { layout: config.layout },
            );
            scope.own(view);
            view.mount({
                layer: config.layer,
                order: config.order,
                modal: config.modal,
            });
            return new RuntimeFairySceneBinding(
                scope,
                view,
                source.node,
                config.layout,
            );
        } catch (error: unknown) {
            scope.dispose();
            throw error;
        }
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

    public constructor(
        private readonly scope: LifetimeScope,
        private readonly view: FairyUIView<unknown>,
        private readonly sceneNode: Node,
        private readonly layout: FairyViewLayout,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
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
        this.scope.dispose();
    }
}
