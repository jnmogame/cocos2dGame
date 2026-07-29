import {
    Event,
    GButton,
    GComponent,
} from 'fairygui-cc';
import { TypedFairyView } from '../../presentation/fairy';
import type {
    FairyChildPath,
    FairyControllerName,
    FairyControllerPage,
} from '../../presentation/fairy';
import { LOGIN_MAIN_COMPONENT_URL } from './LoginFairyDefinitions';
import type { LoginViewPort } from './LoginPresenter';

const CHILDREN = {
    startGame: '按钮_开始游戏',
    agreement: '按钮_勾选',
    serverSelect: '按钮_选服',
} as const satisfies Record<
    string,
    FairyChildPath<typeof LOGIN_MAIN_COMPONENT_URL>
>;

const CONTROLLERS = {
    state: '状态',
} as const satisfies Record<
    string,
    FairyControllerName<typeof LOGIN_MAIN_COMPONENT_URL>
>;

const STATE_PAGES = {
    idle: '登录游戏',
    loading: '加载中',
} as const satisfies Record<
    string,
    FairyControllerPage<typeof LOGIN_MAIN_COMPONENT_URL, '状态'>
>;

/**
 * Typed adapter around the generated FairyGUI component. Presenter code never
 * searches children by string and never depends on FairyGUI controller pages.
 */
export class LoginMainBinding
    extends TypedFairyView<typeof LOGIN_MAIN_COMPONENT_URL>
    implements LoginViewPort {
    private readonly startGameButton: GButton;
    private readonly agreementButton: GButton;
    private startGameHandler?: () => void;
    private _disposed = false;

    public constructor(component: GComponent) {
        super(LOGIN_MAIN_COMPONENT_URL, component);
        this.startGameButton = this.child(
            CHILDREN.startGame,
            GButton,
        );
        this.agreementButton = this.child(
            CHILDREN.agreement,
            GButton,
        );
        // Validate other critical navigation controls during route creation.
        this.child(CHILDREN.serverSelect, GButton);
        this.controller(CONTROLLERS.state);
        this.startGameButton.on(Event.CLICK, this.handleStartGame, this);
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public get acceptedTerms(): boolean {
        return this.agreementButton.selected;
    }

    public setStartGameHandler(handler: () => void): void {
        this.startGameHandler = handler;
    }

    public setBusy(busy: boolean): void {
        if (this._disposed) {
            return;
        }
        this.startGameButton.touchable = !busy;
        this.startGameButton.grayed = busy;
        this.setControllerPage(
            CONTROLLERS.state,
            busy ? STATE_PAGES.loading : STATE_PAGES.idle,
        );
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.startGameButton.off(Event.CLICK, this.handleStartGame, this);
        this.startGameHandler = undefined;
    }

    private handleStartGame(): void {
        if (!this._disposed) {
            this.startGameHandler?.();
        }
    }
}
