import { Color, Node } from 'cc';
import { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import { UIView } from '../../core/ui/UIContracts';
import {
    ButtonView,
    createButton,
    createLabel,
    createScreen,
} from '../../presentation/ui/UIFactory';

export interface LobbyParams {
    readonly title: string;
    readonly lobbyVisits: number;
    readonly coins: number;
    readonly itemCount: number;
    readonly fps: number;
}

export class LobbyView implements UIView<LobbyParams> {
    public readonly node: Node;
    private readonly backButton: ButtonView;

    public constructor(
        private readonly scope: LifetimeScope,
        params: LobbyParams,
        private readonly onBack: () => Promise<void>,
    ) {
        this.node = createScreen('LobbyView', new Color(26, 48, 42, 255));
        createLabel(this.node, `${params.title} · Lobby`, 170, 42);
        createLabel(
            this.node,
            `Lobby visits: ${params.lobbyVisits}  ·  Coins: ${params.coins}`,
            90,
            24,
            new Color(161, 220, 189, 255),
        );
        createLabel(
            this.node,
            `Loaded ${params.itemCount} item configs from the common Asset Bundle.`,
            25,
            20,
            new Color(180, 205, 193, 255),
        );
        createLabel(
            this.node,
            `Performance monitor: ${params.fps.toFixed(1)} FPS`,
            -25,
            18,
            new Color(156, 189, 177, 255),
        );
        this.backButton = createButton(
            this.node,
            'Back to Login',
            -120,
            () => this.handleBack(),
            scope,
        );
    }

    private handleBack(): void {
        if (!this.backButton.button.interactable || this.scope.disposed) {
            return;
        }
        this.backButton.button.interactable = false;
        this.onBack().then(
            () => undefined,
            (error: unknown) => {
                console.error(error);
                if (!this.scope.disposed) {
                    this.backButton.button.interactable = true;
                }
            },
        );
    }
}
