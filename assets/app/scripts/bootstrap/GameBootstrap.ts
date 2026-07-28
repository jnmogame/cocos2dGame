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
import { LobbyParams, LobbyView } from '../features/lobby/LobbyView';
import { AudioChannel } from '../core/audio/AudioService';
import { UILayer } from '../core/ui/UIContracts';
import { AppContext, createAppContext } from './AppContext';
import {
    GAME_SETTINGS,
    ITEM_TABLE,
    PLAYER_PROFILE,
} from './GameDefinitions';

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

        const roots = this.createRuntimeRoots();
        const context = createAppContext(roots.ui, roots.audio);
        this.context = context;
        this.initialize(context).catch((error: unknown) => {
            context.logger.error('Bootstrap initialization failed.', error);
        });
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
        GameBootstrap.active = undefined;
    }

    private async initialize(context: AppContext): Promise<void> {
        context.events.on('scene/change-failed', ({ to, error }) => {
            context.logger.error(`Failed to navigate to "${to}".`, error);
        }, context.scope);

        context.config.register(GAME_SETTINGS);
        context.config.register(ITEM_TABLE);
        await context.performance.measure('bootstrap.config', () => context.config.load());

        const settings = context.config.get(GAME_SETTINGS);
        context.network.setBaseUrl(settings.apiBaseUrl);
        context.audio.setMaxEffectVoices(settings.maxEffectVoices);

        context.save.register(PLAYER_PROFILE);
        let profile = context.save.load(PLAYER_PROFILE);
        if (profile.lobbyVisits === 0 && profile.coins !== settings.initialCoins) {
            profile.coins = settings.initialCoins;
            await context.save.save(PLAYER_PROFILE, profile);
        }
        context.audio.setMasterVolume(profile.audio.master);
        context.audio.setChannelVolume(AudioChannel.Music, profile.audio.music);
        context.audio.setChannelVolume(AudioChannel.Effect, profile.audio.effect);

        context.ui.register<void, void>({
            id: UI_ROUTES.login,
            layer: UILayer.Window,
            mode: 'singleton',
            cache: 'none',
            modal: true,
            create: (scope) => new LoginView(
                scope,
                context.time,
                settings.title,
                () => context.sceneFlow.go(APP_ROUTES.lobby),
            ),
        });
        context.ui.register<LobbyParams, void>({
            id: UI_ROUTES.lobby,
            layer: UILayer.Window,
            mode: 'singleton',
            cache: 'none',
            modal: true,
            create: (scope) => new LobbyView(
                scope,
                this.createLobbyParams(context),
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
                await context.save.update(PLAYER_PROFILE, (draft) => {
                    draft.lobbyVisits += 1;
                });
                await context.ui.open<LobbyParams, void>(
                    UI_ROUTES.lobby,
                    this.createLobbyParams(context),
                    scope,
                );
            },
        });

        await context.sceneFlow.go(APP_ROUTES.login);
        context.logger.info('Application initialized.', {
            title: settings.title,
            items: context.config.get(ITEM_TABLE).rows.length,
        });
    }

    private createLobbyParams(context: AppContext): LobbyParams {
        const settings = context.config.get(GAME_SETTINGS);
        const profile = context.save.get(PLAYER_PROFILE);
        return {
            title: settings.title,
            lobbyVisits: profile.lobbyVisits,
            coins: profile.coins,
            itemCount: context.config.get(ITEM_TABLE).rows.length,
            fps: context.performance.snapshot().fps,
        };
    }

    private createRuntimeRoots(): { readonly ui: Node; readonly audio: Node } {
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

        const audioRoot = new Node('AudioRoot');
        audioRoot.setParent(this.node);
        return {
            ui: uiRoot,
            audio: audioRoot,
        };
    }
}
