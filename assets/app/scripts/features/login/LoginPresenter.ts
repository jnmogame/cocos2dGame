import { IDisposable } from '../../core/lifecycle/Disposable';
import { Logger } from '../../core/logging/Logger';

export interface StartGameUseCase {
    execute(): Promise<void>;
}

export interface LoginViewPort extends IDisposable {
    setStartGameHandler(handler: () => void): void;
    setBusy(busy: boolean): void;
}

export class LoginPresenter implements IDisposable {
    private view?: LoginViewPort;
    private inFlight = false;
    private _disposed = false;

    public constructor(
        private readonly startGame: StartGameUseCase,
        private readonly logger: Logger,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public attach(view: LoginViewPort): void {
        if (this._disposed) {
            throw new Error('Cannot attach a disposed LoginPresenter.');
        }
        if (this.view) {
            throw new Error('LoginPresenter is already attached.');
        }
        this.view = view;
        this.view.setStartGameHandler(() => this.handleStartGame());
        this.view.setBusy(false);
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.view?.dispose();
        this.view = undefined;
    }

    private handleStartGame(): void {
        if (this._disposed || this.inFlight || !this.view) {
            return;
        }
        this.inFlight = true;
        this.view.setBusy(true);
        this.startGame.execute().then(
            () => undefined,
            (error: unknown) => {
                this.logger.error('Failed to start the game from login.', error);
                if (!this._disposed) {
                    this.inFlight = false;
                    this.view?.setBusy(false);
                }
            },
        );
    }
}
