import {
    _decorator,
    Camera,
    Canvas,
    Component,
    director,
    game,
    Game,
    Layers,
    Node,
    UITransform,
    Widget,
} from 'cc';
import {
    ScreenAdapter,
} from '../core/screen/ScreenAdapter';
import type { ScreenSnapshot } from '../core/screen/ScreenAdapter';
import { installFeatureSet } from '../core/feature/FeatureInstaller';
import { LifetimeScope } from '../core/lifecycle/LifetimeScope';
import { AppContext, createAppContext } from './AppContext';
import { AppSceneController } from './AppSceneController';
import { SCENE_ROUTES } from '../generated/fairy/SceneCatalog.generated';
import { GAME_RUNTIME, GAME_SCREEN } from './GameDefinitions';
import { GAME_ENTRY_SCENE, GAME_FEATURES } from './GameFeatures';
const { ccclass } = _decorator;

export enum GameBootstrapState {
    Idle = 'idle',
    Starting = 'starting',
    Ready = 'ready',
    Failed = 'failed',
    Disposed = 'disposed',
}

@ccclass('GameBootstrap')
export class GameBootstrap extends Component {
    private static active?: GameBootstrap;
    private context?: AppContext;
    private runtimeCanvas?: Node;
    private initializationScope?: LifetimeScope;
    private initializationSequence = 0;
    private _state = GameBootstrapState.Idle;
    private _initializationError?: unknown;

    public static get state(): GameBootstrapState {
        return GameBootstrap.active?._state ?? GameBootstrapState.Idle;
    }

    public static get initializationError(): unknown {
        return GameBootstrap.active?._initializationError;
    }

    public static retryInitialization(): void {
        const active = GameBootstrap.active;
        if (!active) {
            throw new Error('No active GameBootstrap instance exists.');
        }
        active.retryInitializationInternal();
    }

    protected onLoad(): void {
        if (GameBootstrap.active && GameBootstrap.active !== this) {
            this.node.destroy();
            return;
        }
        GameBootstrap.active = this;
        director.addPersistRootNode(this.node);

        const screen = new ScreenAdapter(GAME_SCREEN);
        let context: AppContext | undefined;
        try {
            const roots = this.createRuntimeRoots(screen.current);
            context = createAppContext(
                roots.ui,
                roots.audio,
                roots.canvas,
                screen,
                GAME_RUNTIME,
            );
            screen.onChanged((snapshot) => {
                this.resizeRuntimeRoots(roots.canvas, roots.ui, snapshot);
            }, context.scope);
            game.on(Game.EVENT_HIDE, this.handleAppHide, this);
            game.on(Game.EVENT_SHOW, this.handleAppShow, this);
            context.scope.defer(() => {
                game.off(Game.EVENT_HIDE, this.handleAppHide, this);
                game.off(Game.EVENT_SHOW, this.handleAppShow, this);
            });
            this.context = context;
            this.startInitialization(context);
        } catch (error: unknown) {
            context?.dispose();
            if (!context) {
                screen.dispose();
            }
            const runtimeCanvas = this.runtimeCanvas;
            this.runtimeCanvas = undefined;
            if (runtimeCanvas?.isValid) {
                director.removePersistRootNode(runtimeCanvas);
                runtimeCanvas.destroy();
            }
            director.removePersistRootNode(this.node);
            GameBootstrap.active = undefined;
            throw error;
        }
    }

    protected update(deltaTime: number): void {
        this.context?.time.update(deltaTime);
        this.context?.performance.update(deltaTime);
    }

    protected onDestroy(): void {
        if (GameBootstrap.active !== this) {
            return;
        }
        this._state = GameBootstrapState.Disposed;
        this.initializationSequence += 1;
        this.initializationScope?.dispose();
        this.initializationScope = undefined;
        this.context?.dispose();
        this.context = undefined;
        const runtimeCanvas = this.runtimeCanvas;
        this.runtimeCanvas = undefined;
        if (runtimeCanvas?.isValid) {
            director.removePersistRootNode(runtimeCanvas);
            runtimeCanvas.destroy();
        }
        GameBootstrap.active = undefined;
    }

    /**
     * Allows a product-level fatal-error presenter to retry after external
     * state (network, configuration, authentication) has been repaired.
     */
    private retryInitializationInternal(): void {
        if (this._state !== GameBootstrapState.Failed || !this.context) {
            throw new Error('Bootstrap can only retry from the failed state.');
        }
        this.startInitialization(this.context);
    }

    private startInitialization(context: AppContext): void {
        const sequence = ++this.initializationSequence;
        this.initializationScope?.dispose();
        const scope = context.scope.createChild(`bootstrap:${sequence}`);
        this.initializationScope = scope;
        this._state = GameBootstrapState.Starting;
        this._initializationError = undefined;

        void this.initialize(context, scope).then(() => {
            if (sequence !== this.initializationSequence || scope.disposed) {
                return;
            }
            this._state = GameBootstrapState.Ready;
            context.logger.info('Application is ready.', {
                applicationId: context.runtime.applicationId,
                environment: context.runtime.environment,
                features: GAME_FEATURES.map((feature) => feature.id),
            });
        }).catch((error: unknown) => {
            scope.dispose();
            if (sequence !== this.initializationSequence
                || this._state === GameBootstrapState.Disposed) {
                return;
            }
            this.initializationScope = undefined;
            this._state = GameBootstrapState.Failed;
            this._initializationError = error;
            context.logger.error('Bootstrap initialization failed.', error, {
                applicationId: context.runtime.applicationId,
                environment: context.runtime.environment,
            });
        });
    }

    private async initialize(
        context: AppContext,
        scope: LifetimeScope,
    ): Promise<void> {
        context.events.on('scene/change-failed', ({
            to,
            error,
            recoverable,
            sceneCommitted,
        }) => {
            context.logger.error(`Failed to navigate to "${to}".`, error, {
                recoverable,
                sceneCommitted,
            });
            if (recoverable) {
                return;
            }
            // Physical Scene commits cannot roll back. Recover by re-entering
            // the configured entry Scene unless that transition itself failed.
            if (sceneCommitted && to !== GAME_ENTRY_SCENE.id) {
                void context.sceneFlow.go(GAME_ENTRY_SCENE).catch(
                    (recoveryError: unknown) => {
                        this.failRuntime(
                            context,
                            recoveryError,
                            `scene-recovery:${to}`,
                        );
                    },
                );
                return;
            }
            this.failRuntime(
                context,
                error,
                `scene:${to}`,
            );
        }, scope);

        /*
         * Application composition root:
         * 1. Register game config and save slots.
         * 2. Install independent business features through FeatureInstaller.
         * 3. Register SceneFlow/UI routes.
         * 4. Navigate to the first game flow.
         *
         * Keep business code out of GameBootstrap. This method is only the
         * asynchronous assembly boundary for the application.
         */
        context.sceneFlow.registerCatalog(SCENE_ROUTES, scope);
        for (const scene of SCENE_ROUTES) {
            context.sceneFlow.configure(scene, {
                install: (sceneScope) => this.installSceneControllers(
                    context,
                    sceneScope,
                ),
            }, scope);
        }
        await installFeatureSet(GAME_FEATURES, context, scope);
        await context.sceneFlow.go(GAME_ENTRY_SCENE);

        context.logger.info('Application features initialized.', {
            designWidth: GAME_SCREEN.designWidth,
            designHeight: GAME_SCREEN.designHeight,
        });
    }

    private failRuntime(
        context: AppContext,
        error: unknown,
        source: string,
    ): void {
        if (this._state === GameBootstrapState.Disposed
            || this._state === GameBootstrapState.Failed) {
            return;
        }
        this.initializationSequence += 1;
        this.initializationScope?.dispose();
        this.initializationScope = undefined;
        this._state = GameBootstrapState.Failed;
        this._initializationError = error;
        context.logger.error('Application entered the failed state.', error, {
            source,
        });
    }

    private async installSceneControllers(
        context: AppContext,
        sceneScope: LifetimeScope,
    ): Promise<void> {
        const scene = director.getScene();
        if (!scene) {
            throw new Error(
                'Cannot install Scene controllers without an active Scene.',
            );
        }
        const controllers = scene.getComponentsInChildren(AppSceneController);
        for (const controller of controllers) {
            await controller.initialize(context, sceneScope);
        }
    }

    private readonly handleAppHide = (): void => {
        const context = this.context;
        if (!context) {
            return;
        }
        context.audio.pauseAll();
        void context.save.flush().catch((error: unknown) => {
            context.logger.error(
                'Failed to flush pending saves while entering background.',
                error,
            );
        });
    };

    private readonly handleAppShow = (): void => {
        this.context?.audio.resumeAll();
    };

    private createRuntimeRoots(snapshot: ScreenSnapshot): {
        readonly canvas: Node;
        readonly ui: Node;
        readonly audio: Node;
    } {
        const scene = director.getScene();
        if (!scene) {
            throw new Error('Cannot create application UI roots without an active scene.');
        }

        const canvasNode = new Node('Canvas');
        canvasNode.layer = Layers.Enum.UI_2D;
        canvasNode.setParent(scene);
        director.addPersistRootNode(canvasNode);
        this.runtimeCanvas = canvasNode;
        canvasNode.setPosition(
            snapshot.visibleWidth / 2,
            snapshot.visibleHeight / 2,
        );
        canvasNode.addComponent(UITransform).setContentSize(
            snapshot.visibleWidth,
            snapshot.visibleHeight,
        );
        const canvas = canvasNode.addComponent(Canvas);
        const canvasWidget = canvasNode.addComponent(Widget);
        canvasWidget.isAlignTop = true;
        canvasWidget.isAlignBottom = true;
        canvasWidget.isAlignLeft = true;
        canvasWidget.isAlignRight = true;
        canvasWidget.top = 0;
        canvasWidget.bottom = 0;
        canvasWidget.left = 0;
        canvasWidget.right = 0;

        const cameraNode = new Node('UICamera');
        cameraNode.layer = Layers.Enum.DEFAULT;
        cameraNode.setParent(canvasNode);
        const camera = cameraNode.addComponent(Camera);
        camera.projection = Camera.ProjectionType.ORTHO;
        camera.visibility = Layers.Enum.UI_2D;
        canvas.cameraComponent = camera;

        const uiRoot = new Node('UIRoot');
        uiRoot.layer = Layers.Enum.UI_2D;
        uiRoot.setParent(canvasNode);
        uiRoot.addComponent(UITransform).setContentSize(
            snapshot.visibleWidth,
            snapshot.visibleHeight,
        );
        const widget = uiRoot.addComponent(Widget);
        widget.isAlignTop = true;
        widget.isAlignBottom = true;
        widget.isAlignLeft = true;
        widget.isAlignRight = true;
        widget.top = 0;
        widget.bottom = 0;
        widget.left = 0;
        widget.right = 0;

        const audioRoot = new Node('AudioRoot');
        audioRoot.setParent(this.node);
        return {
            canvas: canvasNode,
            ui: uiRoot,
            audio: audioRoot,
        };
    }

    private resizeRuntimeRoots(
        canvasRoot: Node,
        uiRoot: Node,
        snapshot: ScreenSnapshot,
    ): void {
        if (!canvasRoot.isValid || !uiRoot.isValid) {
            return;
        }
        canvasRoot.setPosition(
            snapshot.visibleWidth / 2,
            snapshot.visibleHeight / 2,
        );
        canvasRoot.getComponent(UITransform)?.setContentSize(
            snapshot.visibleWidth,
            snapshot.visibleHeight,
        );
        uiRoot.getComponent(UITransform)?.setContentSize(
            snapshot.visibleWidth,
            snapshot.visibleHeight,
        );
    }
}
