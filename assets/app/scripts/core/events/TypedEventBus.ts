import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';

type EventName<TEvents extends object> = Extract<keyof TEvents, string>;
type Listener<TPayload> = (payload: TPayload) => void;

class EventSubscription implements IDisposable {
    private _disposed = false;

    public constructor(private readonly unsubscribe: () => void) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.unsubscribe();
    }
}

export class TypedEventBus<TEvents extends object> implements IDisposable {
    private readonly listeners = new Map<string, Set<Listener<unknown>>>();
    private _disposed = false;

    public constructor(
        private readonly onListenerError: (
            eventName: EventName<TEvents>,
            error: unknown,
        ) => void = (eventName, error) => {
            console.error(`Event listener for "${eventName}" failed.`, error);
        },
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public on<TKey extends EventName<TEvents>>(
        eventName: TKey,
        listener: Listener<TEvents[TKey]>,
        scope?: LifetimeScope,
    ): IDisposable {
        this.assertActive();
        let eventListeners = this.listeners.get(eventName);
        if (!eventListeners) {
            eventListeners = new Set<Listener<unknown>>();
            this.listeners.set(eventName, eventListeners);
        }

        const storedListener = listener as Listener<unknown>;
        eventListeners.add(storedListener);
        const subscription = new EventSubscription(() => {
            eventListeners?.delete(storedListener);
            if (eventListeners?.size === 0) {
                this.listeners.delete(eventName);
            }
        });
        return scope ? scope.own(subscription) : subscription;
    }

    public once<TKey extends EventName<TEvents>>(
        eventName: TKey,
        listener: Listener<TEvents[TKey]>,
        scope?: LifetimeScope,
    ): IDisposable {
        let subscription: IDisposable;
        subscription = this.on(eventName, (payload) => {
            subscription.dispose();
            listener(payload);
        }, scope);
        return subscription;
    }

    public emit<TKey extends EventName<TEvents>>(
        eventName: TKey,
        payload: TEvents[TKey],
    ): void {
        this.assertActive();
        const eventListeners = this.listeners.get(eventName);
        if (!eventListeners) {
            return;
        }

        for (const listener of Array.from(eventListeners)) {
            try {
                listener(payload);
            } catch (error: unknown) {
                try {
                    this.onListenerError(eventName, error);
                } catch (handlerError: unknown) {
                    try {
                        console.error(
                            `Event error handler for "${eventName}" failed.`,
                            handlerError,
                        );
                    } catch {
                        // Event delivery must continue for remaining listeners.
                    }
                }
            }
        }
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.listeners.clear();
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('TypedEventBus is disposed.');
        }
    }
}
