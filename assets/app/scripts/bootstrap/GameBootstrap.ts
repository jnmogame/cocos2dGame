import {
    _decorator,
    Camera,
    Canvas,
    Component,
    director,
    Layers,
    Node,
    UITransform,
    view,
    Widget,
} from 'cc';
import { LoginView } from '../features/login/LoginView';
import { LobbyView } from '../features/lobby/LobbyView';
import { UILayer } from '../core/ui/UIContracts';
import { AppContext, createAppContext } from './AppContext';

const { ccclass } = _decorator;

export const APP_ROUTES = {
    login: 'login',
    lobby: 'lobby',
} as const;

export const UI_ROUTES = {
    login: 'ui/login',
    lobby: 'ui/lobby',
} as const;

@ccclass('GameBootstrap')
export class GameBootstrap extends Component {
    private static active?: GameBootstrap;
    private context?: AppContext;

    protected onLoad(): void {
        if (GameBootstrap.active && GameBootstrap.active !== this) {
            this.node.destroy();
            return;
        }
        GameBootstrap.active = this;
        director.addPersistRootNode(this.node);

        const uiRoot = this.createUIRoot();
        const context = createAppContext(uiRoot);
        this.context = context;

        context.events.on('scene/change-failed', ({ to, error }) => {
            console.error(`[SceneFlow] Failed to navigate to "${to}".`, error);
        }, context.scope);

        context.ui.register<void, void>({
            id: UI_ROUTES.login,
            layer: UILayer.Window,
            mode: 'singleton',
            cache: 'none',
            modal: true,
            create: (scope) => new LoginView(
                scope,
                context.time,
                () => context.sceneFlow.go(APP_ROUTES.lobby),
            ),
        });
        context.ui.register<void, void>({
            id: UI_ROUTES.lobby,
            layer: UILayer.Window,
            mode: 'singleton',
            cache: 'none',
            modal: true,
            create: (scope) => new LobbyView(
                scope,
                () => context.sceneFlow.go(APP_ROUTES.login),
            ),
        });

        context.sceneFlow.register({
            id: APP_ROUTES.login,
            install: async (scope) => {
                await context.ui.open<void, void>(UI_ROUTES.login, undefined, scope);
            },
        });
        context.sceneFlow.register({
            id: APP_ROUTES.lobby,
            install: async (scope) => {
                await context.ui.open<void, void>(UI_ROUTES.lobby, undefined, scope);
            },
        });

        context.sceneFlow.go(APP_ROUTES.login).catch((error: unknown) => {
            console.error('[Bootstrap] Initial navigation failed.', error);
        });
    }

    protected update(deltaTime: number): void {
        this.context?.time.update(deltaTime);
    }

    protected onDestroy(): void {
        if (GameBootstrap.active !== this) {
            return;
        }
        this.context?.dispose();
        this.context = undefined;
        GameBootstrap.active = undefined;
    }

    private createUIRoot(): Node {
        const canvasNode = new Node('AppCanvas');
        canvasNode.layer = Layers.Enum.UI_2D;
        canvasNode.setParent(this.node);
        const designResolution = view.getDesignResolutionSize();
        canvasNode.setPosition(
            designResolution.width / 2,
            designResolution.height / 2,
        );
        canvasNode.addComponent(UITransform).setContentSize(designResolution);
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
        uiRoot.addComponent(UITransform);
        const widget = uiRoot.addComponent(Widget);
        widget.isAlignTop = true;
        widget.isAlignBottom = true;
        widget.isAlignLeft = true;
        widget.isAlignRight = true;
        widget.top = 0;
        widget.bottom = 0;
        widget.left = 0;
        widget.right = 0;
        return uiRoot;
    }
}
