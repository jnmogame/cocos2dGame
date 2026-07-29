import { DisposableAction, IDisposable } from './Disposable';

export type DisposeErrorHandler = (scopeName: string, error: unknown) => void;

/**
 * Owns every short-lived resource created by a feature. Disposing a parent
 * disposes its children in reverse creation order.
 */
export class LifetimeScope implements IDisposable {
    private readonly owned: IDisposable[] = [];
    private _disposed = false;

    public constructor(
        public readonly name: string,
        private readonly onDisposeError: DisposeErrorHandler = () => undefined,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public own<T extends IDisposable>(value: T): T {
        if (this._disposed) {
            value.dispose();
            throw new Error(`LifetimeScope "${this.name}" is already disposed.`);
        }

        this.owned.push(value);
        return value;
    }

    public defer(action: () => void): IDisposable {
        return this.own(new DisposableAction(action));
    }

    public createChild(name: string): LifetimeScope {
        return this.own(new LifetimeScope(
            `${this.name}/${name}`,
            this.onDisposeError,
        ));
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }

        this._disposed = true;
        for (let index = this.owned.length - 1; index >= 0; index -= 1) {
            try {
                this.owned[index].dispose();
            } catch (error: unknown) {
                try {
                    this.onDisposeError(this.name, error);
                } catch (handlerError: unknown) {
                    try {
                        console.error(
                            `Dispose error handler for "${this.name}" failed.`,
                            handlerError,
                        );
                    } catch {
                        // Teardown must continue through every owned resource.
                    }
                }
            }
        }
        this.owned.length = 0;
    }
}
