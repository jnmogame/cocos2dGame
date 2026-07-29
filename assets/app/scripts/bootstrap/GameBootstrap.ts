import {
    _decorator,
    Camera,
    Canvas,
    Component,
    director,
    Layers,
    Node,
    UITransform,
    Widget,
} from 'cc';
import {
    ScreenAdapter,
} from '../core/screen/ScreenAdapter';
import type { ScreenSnapshot } from '../core/screen/ScreenAdapter';
import { AppContext, createAppContext } from './AppContext';
import { GAME_SCREEN } from './GameDefinitions';
const { ccclass } = _decorator;

@ccclass('GameBootstrap')
export class GameBootstrap extends Component {
    private static active?: GameBootstrap;
    private context?: AppContext;
    private runtimeCanvas?: Node;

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
            );
            screen.onChanged((snapshot) => {
                this.resizeRuntimeRoots(roots.canvas, roots.ui, snapshot);
            }, context.scope);
            this.context = context;
            this.initialize(context).catch((error: unknown) => {
                context?.logger.error('Bootstrap initialization failed.', error);
            });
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

    private async initialize(context: AppContext): Promise<void> {
        context.events.on('scene/change-failed', ({ to, error }) => {
            context.logger.error(`Failed to navigate to "${to}".`, error);
        }, context.scope);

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
        context.logger.info('Clean application template initialized.', {
            designWidth: GAME_SCREEN.designWidth,
            designHeight: GAME_SCREEN.designHeight,
        });
    }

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
