import { Color, Label, Node } from 'cc';
import { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import { TimeDomain, TimeService } from '../../core/time/TimeService';
import { UIView } from '../../core/ui/UIContracts';
import {
    ButtonView,
    createButton,
    createLabel,
    createScreen,
} from '../../presentation/ui/UIFactory';

export class LoginView implements UIView<void> {
    public readonly node: Node;
    private readonly uptimeLabel: Label;
    private readonly loginButton: ButtonView;

    public constructor(
        private readonly scope: LifetimeScope,
        time: TimeService,
        private readonly onLogin: () => Promise<void>,
    ) {
        this.node = createScreen('LoginView', new Color(20, 31, 52, 255));
        createLabel(this.node, 'Enterprise 2D Game Architecture', 165, 42);
        createLabel(this.node, 'Login Feature', 90, 30, new Color(140, 188, 255, 255));
        this.uptimeLabel = createLabel(this.node, '', 25, 22);
        this.loginButton = createButton(
            this.node,
            'Enter Lobby',
            -90,
            () => this.handleLogin(),
            scope,
        );
        createLabel(
            this.node,
            'UI, timers and listeners are owned by the Login scene scope.',
            -190,
            18,
            new Color(172, 183, 205, 255),
        );

        const updateUptime = () => {
            this.uptimeLabel.string = `UI clock: ${time.now(TimeDomain.UI).toFixed(1)}s`;
        };
        updateUptime();
        time.repeat(TimeDomain.UI, 0.1, updateUptime, scope);
    }

    private handleLogin(): void {
        if (!this.loginButton.button.interactable || this.scope.disposed) {
            return;
        }
        this.loginButton.button.interactable = false;
        this.onLogin().then(
            () => undefined,
            (error: unknown) => {
                console.error(error);
                if (!this.scope.disposed) {
                    this.loginButton.button.interactable = true;
                }
            },
        );
    }
}
