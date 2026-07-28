import { IDisposable } from '../lifecycle/Disposable';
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

    public register<T>(definition: PoolDefinition<T>): void {
        this.assertActive();
        if (this.pools.has(definition.id)) {
            throw new Error(`Pool "${definition.id}" is already registered.`);
        }
        this.pools.set(definition.id, {
            definition,
            idle: [],
            active: 0,
        } as PoolState<unknown>);
    }

    public acquire<T>(definition: PoolDefinition<T>, scope: LifetimeScope): PoolLease<T> {
        this.assertActive();
        const state = this.pools.get(definition.id) as PoolState<T> | undefined;
        if (!state) {
            throw new Error(`Pool "${definition.id}" is not registered.`);
        }

        let value = state.idle.pop();
        while (value !== undefined && state.definition.validate?.(value) === false) {
            state.definition.destroy?.(value);
            value = state.idle.pop();
        }
        value ??= state.definition.create();
        state.active += 1;

        return scope.own(new ManagedPoolLease(value, (released) => {
            state.active = Math.max(0, state.active - 1);
            const valid = state.definition.validate?.(released) ?? true;
            if (
                this._disposed
                || !valid
                || state.idle.length >= (state.definition.maxIdle ?? 32)
            ) {
                state.definition.destroy?.(released);
                return;
            }
            state.definition.reset?.(released);
            state.idle.push(released);
        }));
    }

    public trim(id: string, keep = 0): void {
        const state = this.pools.get(id);
        if (!state) {
            return;
        }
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
        for (const id of Array.from(this.pools.keys())) {
            this.trim(id);
        }
        this.pools.clear();
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('PoolService is disposed.');
        }
    }
}
