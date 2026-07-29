import { DisposableAction, IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';

export interface PoolDefinition<T> {
    readonly id: string;
    readonly create: () => T;
    readonly reset?: (value: T) => void;
    readonly destroy?: (value: T) => void;
    readonly validate?: (value: T) => boolean;
    readonly maxIdle?: number;
}

export interface PoolLease<T> extends IDisposable {
    readonly value: T;
}

interface PoolState<T> {
    readonly definition: PoolDefinition<T>;
    readonly idle: T[];
    active: number;
    registered: boolean;
}

class ManagedPoolLease<T> implements PoolLease<T> {
    private _disposed = false;

    public constructor(
        public readonly value: T,
        private readonly release: (value: T) => void,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.release(this.value);
    }
}

export interface PoolStats {
    readonly id: string;
    readonly active: number;
    readonly idle: number;
}

export class PoolService implements IDisposable {
    private readonly pools = new Map<string, PoolState<unknown>>();
    private _disposed = false;

    public get disposed(): boolean {
        return this._disposed;
    }

    public register<T>(
        definition: PoolDefinition<T>,
        ownerScope?: LifetimeScope,
    ): IDisposable {
        this.assertActive();
        if (!definition.id.trim()) {
            throw new Error('Pool id cannot be empty.');
        }
        if (this.pools.has(definition.id)) {
            throw new Error(`Pool "${definition.id}" is already registered.`);
        }
        const maxIdle = definition.maxIdle ?? 32;
        if (!Number.isInteger(maxIdle) || maxIdle < 0 || maxIdle > 100_000) {
            throw new Error(
                `Pool "${definition.id}" maxIdle must be an integer between 0 and 100000.`,
            );
        }
        const state = {
            definition,
            idle: [],
            active: 0,
            registered: true,
        } as PoolState<T>;
        this.pools.set(definition.id, state as PoolState<unknown>);
        const registration = new DisposableAction(() => {
            if (this.pools.get(definition.id) !== state) {
                return;
            }
            state.registered = false;
            this.pools.delete(definition.id);
            this.trimState(state, 0);
        });
        return ownerScope?.own(registration) ?? registration;
    }

    public acquire<T>(definition: PoolDefinition<T>, scope: LifetimeScope): PoolLease<T> {
        this.assertActive();
        const state = this.pools.get(definition.id) as PoolState<T> | undefined;
        if (!state) {
            throw new Error(`Pool "${definition.id}" is not registered.`);
        }
        if (state.definition !== definition) {
            throw new Error(
                `Pool "${definition.id}" is not the registered definition.`,
            );
        }

        let value = state.idle.pop();
        while (value !== undefined) {
            let valid: boolean;
            try {
                valid = state.definition.validate?.(value) ?? true;
            } catch (error: unknown) {
                state.definition.destroy?.(value);
                throw error;
            }
            if (valid) {
                break;
            }
            state.definition.destroy?.(value);
            value = state.idle.pop();
        }
        value ??= state.definition.create();
        state.active += 1;

        return scope.own(new ManagedPoolLease(value, (released) => {
            state.active = Math.max(0, state.active - 1);
            let valid: boolean;
            try {
                valid = state.definition.validate?.(released) ?? true;
            } catch (error: unknown) {
                state.definition.destroy?.(released);
                throw error;
            }
            if (
                this._disposed
                || !state.registered
                || !valid
                || state.idle.length >= (state.definition.maxIdle ?? 32)
            ) {
                state.definition.destroy?.(released);
                return;
            }
            try {
                state.definition.reset?.(released);
            } catch (error: unknown) {
                state.definition.destroy?.(released);
                throw error;
            }
            state.idle.push(released);
        }));
    }

    public trim(id: string, keep = 0): void {
        this.assertActive();
        if (!Number.isInteger(keep) || keep < 0) {
            throw new Error('Pool trim count must be a non-negative integer.');
        }
        const state = this.pools.get(id);
        if (!state) {
            return;
        }
        this.trimState(state, keep);
    }

    private trimState<T>(state: PoolState<T>, keep: number): void {
        while (state.idle.length > Math.max(0, keep)) {
            const value = state.idle.pop();
            if (value !== undefined) {
                state.definition.destroy?.(value);
            }
        }
    }

    public stats(): readonly PoolStats[] {
        return Array.from(this.pools.entries()).map(([id, state]) => ({
            id,
            active: state.active,
            idle: state.idle.length,
        }));
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        for (const state of this.pools.values()) {
            state.registered = false;
            this.trimState(state, 0);
        }
        this.pools.clear();
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('PoolService is disposed.');
        }
    }
}
