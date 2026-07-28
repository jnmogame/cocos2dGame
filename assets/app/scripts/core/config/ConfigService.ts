import { JsonAsset } from 'cc';
import { IAssetService, AssetKey } from '../assets/AssetTypes';
import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';

export interface ConfigDefinition<T> {
    readonly id: string;
    readonly asset: AssetKey<JsonAsset>;
    readonly decode: (value: unknown) => T;
}

export interface ConfigTable<TKey, TRow> {
    readonly rows: readonly TRow[];
    readonly byId: ReadonlyMap<TKey, TRow>;
}

export class ConfigService implements IDisposable {
    private readonly definitions = new Map<string, ConfigDefinition<unknown>>();
    private readonly values = new Map<string, unknown>();
    private readonly scope: LifetimeScope;
    private _disposed = false;

    public constructor(
        private readonly assets: IAssetService,
        appScope: LifetimeScope,
    ) {
        this.scope = appScope.createChild('config');
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public register<T>(definition: ConfigDefinition<T>): void {
        this.assertActive();
        if (this.definitions.has(definition.id)) {
            throw new Error(`Config "${definition.id}" is already registered.`);
        }
        this.definitions.set(definition.id, definition as ConfigDefinition<unknown>);
    }

    public async load(ids?: readonly string[]): Promise<void> {
        this.assertActive();
        const selected = ids
            ? ids.map((id) => this.requireDefinition(id))
            : Array.from(this.definitions.values());

        await Promise.all(selected.map(async (definition) => {
            if (this.values.has(definition.id)) {
                return;
            }
            const handle = await this.assets.acquire(definition.asset, this.scope);
            const decoded = definition.decode(handle.asset.json);
            this.values.set(definition.id, deepFreeze(decoded));
        }));
    }

    public get<T>(definition: ConfigDefinition<T>): T {
        this.assertActive();
        if (!this.values.has(definition.id)) {
            throw new Error(`Config "${definition.id}" has not been loaded.`);
        }
        return this.values.get(definition.id) as T;
    }

    public has(id: string): boolean {
        return this.values.has(id);
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.values.clear();
        this.definitions.clear();
        this.scope.dispose();
    }

    private requireDefinition(id: string): ConfigDefinition<unknown> {
        const definition = this.definitions.get(id);
        if (!definition) {
            throw new Error(`Config "${id}" is not registered.`);
        }
        return definition;
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('ConfigService is disposed.');
        }
    }
}

export function defineConfig<T>(
    id: string,
    asset: AssetKey<JsonAsset>,
    decode: (value: unknown) => T,
): ConfigDefinition<T> {
    return Object.freeze({ id, asset, decode });
}

export function decodeTable<TKey, TRow>(
    value: unknown,
    getKey: (row: TRow) => TKey,
    validate: (row: unknown, index: number) => TRow,
): ConfigTable<TKey, TRow> {
    if (!Array.isArray(value)) {
        throw new Error('Config table must be an array.');
    }
    const rows = value.map((row, index) => validate(row, index));
    const byId = new Map<TKey, TRow>();
    for (const row of rows) {
        const key = getKey(row);
        if (byId.has(key)) {
            throw new Error(`Duplicate config table key "${String(key)}".`);
        }
        byId.set(key, row);
    }
    return { rows, byId };
}

function deepFreeze<T>(value: T): T {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.freeze(value);
        const record = value as Record<string, unknown>;
        for (const key of Object.keys(record)) {
            deepFreeze(record[key]);
        }
    }
    return value;
}
