import { Color, Node } from 'cc';
import { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import { UIView } from '../../core/ui/UIContracts';
import {
    ButtonView,
    createButton,
    createLabel,
    createScreen,
} from '../../presentation/ui/UIFactory';

export class LobbyView implements UIView<void> {
    public readonly node: Node;
    private readonly backButton: ButtonView;

    public constructor(
        private readonly scope: LifetimeScope,
        private readonly onBack: () => Promise<void>,
    ) {
        this.node = createScreen('LobbyView', new Color(26, 48, 42, 255));
        createLabel(this.node, 'Lobby', 155, 48);
        createLabel(
            this.node,
            'The Login scope was disposed automatically.',
            65,
            24,
            new Color(161, 220, 189, 255),
        );
        this.backButton = createButton(
            this.node,
            'Back to Login',
            -70,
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
