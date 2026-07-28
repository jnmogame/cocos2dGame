export interface IDisposable {
    readonly disposed: boolean;
    dispose(): void;
}

export class DisposableAction implements IDisposable {
    private _disposed = false;

    public constructor(private readonly action: () => void) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }

        this._disposed = true;
        this.action();
    }
}
