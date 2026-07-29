import { JsonAsset } from 'cc';
import { IAssetService, AssetKey } from '../assets/AssetTypes';
import { DisposableAction, IDisposable } from '../lifecycle/Disposable';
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

export interface ConfigServiceStats {
    readonly registered: number;
    readonly loaded: number;
    readonly pending: number;
}

interface ConfigRecord<T> {
    readonly definition: ConfigDefinition<T>;
    readonly scope: LifetimeScope;
    value?: T;
    loaded: boolean;
    pending?: Promise<void>;
}

export class ConfigService implements IDisposable {
    private readonly records = new Map<string, ConfigRecord<unknown>>();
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

    public stats(): ConfigServiceStats {
        const records = Array.from(this.records.values());
        return {
            registered: records.length,
            loaded: records.filter((record) => record.loaded).length,
            pending: records.filter((record) => record.pending).length,
        };
    }

    public register<T>(
        definition: ConfigDefinition<T>,
        ownerScope?: LifetimeScope,
    ): IDisposable {
        this.assertActive();
        if (!/^[a-z0-9][a-z0-9._/-]{0,127}$/i.test(definition.id)) {
            throw new Error('Config id contains unsupported characters.');
        }
        if (this.records.has(definition.id)) {
            throw new Error(`Config "${definition.id}" is already registered.`);
        }
        const record: ConfigRecord<T> = {
            definition,
            scope: this.scope.createChild(definition.id),
            loaded: false,
        };
        this.records.set(
            definition.id,
            record as ConfigRecord<unknown>,
        );
        const registration = new DisposableAction(() => {
            if (this.records.get(definition.id) !== record) {
                return;
            }
            this.records.delete(definition.id);
            record.scope.dispose();
        });
        return ownerScope?.own(registration) ?? registration;
    }

    public async load(ids?: readonly string[]): Promise<void> {
        this.assertActive();
        const selected = ids
            ? ids.map((id) => this.requireRecord(id))
            : Array.from(this.records.values());

        await Promise.all(selected.map((record) => this.loadRecord(record)));
    }

    public get<T>(definition: ConfigDefinition<T>): T {
        this.assertActive();
        const record = this.records.get(definition.id) as
            ConfigRecord<T> | undefined;
        if (!record || record.definition !== definition) {
            throw new Error(
                `Config "${definition.id}" is not the registered definition.`,
            );
        }
        if (!record.loaded) {
            throw new Error(`Config "${definition.id}" has not been loaded.`);
        }
        return record.value as T;
    }

    public has(id: string): boolean {
        return this.records.get(id)?.loaded ?? false;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.records.clear();
        this.scope.dispose();
    }

    private requireRecord(id: string): ConfigRecord<unknown> {
        const record = this.records.get(id);
        if (!record) {
            throw new Error(`Config "${id}" is not registered.`);
        }
        return record;
    }

    private loadRecord(record: ConfigRecord<unknown>): Promise<void> {
        if (record.loaded) {
            return Promise.resolve();
        }
        if (record.pending) {
            return record.pending;
        }

        const loadScope = record.scope.createChild('load');
        const operation = (async () => {
            try {
                const handle = await this.assets.acquire(
                    record.definition.asset,
                    loadScope,
                );
                const decoded = record.definition.decode(handle.asset.json);
                if (this.records.get(record.definition.id) !== record) {
                    throw new Error(
                        `Config "${record.definition.id}" was unregistered while loading.`,
                    );
                }
                record.value = deepFreeze(decoded);
                record.loaded = true;
            } catch (error: unknown) {
                loadScope.dispose();
                throw error;
            }
        })();
        record.pending = operation;
        operation.then(
            () => {
                if (record.pending === operation) {
                    record.pending = undefined;
                }
            },
            () => {
                if (record.pending === operation) {
                    record.pending = undefined;
                }
            },
        );
        return operation;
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
