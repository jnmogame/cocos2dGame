import { IDisposable } from '../lifecycle/Disposable';

export interface CancellationToken {
    readonly cancelled: boolean;
    throwIfCancelled(): void;
    onCancelled(callback: () => void): IDisposable;
}

class CancellationSubscription implements IDisposable {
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

export class CancellationSource implements CancellationToken, IDisposable {
    private readonly callbacks = new Set<() => void>();
    private _cancelled = false;

    public get cancelled(): boolean {
        return this._cancelled;
    }

    public get disposed(): boolean {
        return this._cancelled;
    }

    public throwIfCancelled(): void {
        if (this._cancelled) {
            throw new Error('Operation cancelled.');
        }
    }

    public onCancelled(callback: () => void): IDisposable {
        if (this._cancelled) {
            callback();
            return new CancellationSubscription(() => undefined);
        }

        this.callbacks.add(callback);
        return new CancellationSubscription(() => this.callbacks.delete(callback));
    }

    public cancel(): void {
        if (this._cancelled) {
            return;
        }

        this._cancelled = true;
        const callbacks = Array.from(this.callbacks);
        this.callbacks.clear();
        let firstError: unknown;
        let hasError = false;
        for (const callback of callbacks) {
            try {
                callback();
            } catch (error: unknown) {
                if (!hasError) {
                    firstError = error;
                    hasError = true;
                }
            }
        }
        if (hasError) {
            throw firstError;
        }
    }

    public dispose(): void {
        this.cancel();
    }
}
