import { IDisposable } from '../lifecycle/Disposable';

export interface StorageAdapter {
    get(key: string): string | null;
    set(key: string, value: string): void;
    remove(key: string): void;
}

export interface SaveMigration<T> {
    readonly from: number;
    readonly to: number;
    readonly migrate: (oldValue: unknown) => T;
}

export interface SaveSlot<T> {
    readonly id: string;
    readonly version: number;
    readonly createDefault: () => T;
    readonly validate: (value: unknown) => T;
    readonly migrations?: readonly SaveMigration<unknown>[];
}

interface SaveEnvelope {
    readonly version: number;
    readonly updatedAt: number;
    readonly checksum: string;
    readonly payload: unknown;
}

export class SaveService implements IDisposable {
    private readonly slots = new Map<string, SaveSlot<unknown>>();
    private readonly cache = new Map<string, unknown>();
    private readonly queues = new Map<string, Promise<void>>();
    private _disposed = false;

    public constructor(
        private readonly storage: StorageAdapter,
        private readonly namespace: string,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public register<T>(slot: SaveSlot<T>): void {
        this.assertActive();
        if (slot.version < 1 || !Number.isInteger(slot.version)) {
            throw new Error(`Save slot "${slot.id}" has an invalid version.`);
        }
        if (this.slots.has(slot.id)) {
            throw new Error(`Save slot "${slot.id}" is already registered.`);
        }
        this.slots.set(slot.id, slot as SaveSlot<unknown>);
    }

    public load<T>(slot: SaveSlot<T>): T {
        this.assertActive();
        this.requireSlot(slot.id);
        const candidates = [
            this.readEnvelope(this.key(slot.id, 'main')),
            this.readEnvelope(this.key(slot.id, 'temp')),
            this.readEnvelope(this.key(slot.id, 'backup')),
        ].filter((value): value is SaveEnvelope => value !== undefined)
            .sort((left, right) => right.updatedAt - left.updatedAt);

        let value: T;
        if (candidates.length === 0) {
            value = slot.validate(slot.createDefault());
        } else {
            value = this.migrateAndValidate(slot, candidates[0]);
        }
        const cloned = cloneJson(value);
        this.cache.set(slot.id, cloned);
        return cloneJson(cloned);
    }

    public get<T>(slot: SaveSlot<T>): T {
        if (!this.cache.has(slot.id)) {
            return this.load(slot);
        }
        return cloneJson(this.cache.get(slot.id) as T);
    }

    public async save<T>(slot: SaveSlot<T>, value: T): Promise<void> {
        this.assertActive();
        this.requireSlot(slot.id);
        const validated = slot.validate(cloneJson(value));
        const previous = this.queues.get(slot.id) ?? Promise.resolve();
        const operation = previous.catch(() => undefined).then(() => {
            const serializedPayload = JSON.stringify(validated);
            const envelope: SaveEnvelope = {
                version: slot.version,
                updatedAt: Date.now(),
                checksum: checksum(serializedPayload),
                payload: validated,
            };
            const mainKey = this.key(slot.id, 'main');
            const oldMain = this.storage.get(mainKey);
            this.storage.set(this.key(slot.id, 'temp'), JSON.stringify(envelope));
            if (oldMain !== null) {
                this.storage.set(this.key(slot.id, 'backup'), oldMain);
            }
            this.storage.set(mainKey, JSON.stringify(envelope));
            this.storage.remove(this.key(slot.id, 'temp'));
            this.cache.set(slot.id, cloneJson(validated));
        });
        this.queues.set(slot.id, operation);
        await operation;
    }

    public async update<T>(
        slot: SaveSlot<T>,
        mutate: (draft: T) => void,
    ): Promise<T> {
        const draft = this.get(slot);
        mutate(draft);
        await this.save(slot, draft);
        return draft;
    }

    public reset<T>(slot: SaveSlot<T>): T {
        this.storage.remove(this.key(slot.id, 'main'));
        this.storage.remove(this.key(slot.id, 'temp'));
        this.storage.remove(this.key(slot.id, 'backup'));
        const value = slot.createDefault();
        this.cache.set(slot.id, cloneJson(value));
        return value;
    }

    public dispose(): void {
        this._disposed = true;
        this.slots.clear();
        this.cache.clear();
        this.queues.clear();
    }

    private migrateAndValidate<T>(slot: SaveSlot<T>, envelope: SaveEnvelope): T {
        if (envelope.version > slot.version) {
            throw new Error(
                `Save slot "${slot.id}" is newer than this client (${envelope.version} > ${slot.version}).`,
            );
        }
        let version = envelope.version;
        let payload = envelope.payload;
        while (version < slot.version) {
            const migration = slot.migrations?.find((item) => item.from === version);
            if (!migration || migration.to <= version) {
                throw new Error(`Missing migration for "${slot.id}" from version ${version}.`);
            }
            payload = migration.migrate(payload);
            version = migration.to;
        }
        return slot.validate(payload);
    }

    private readEnvelope(key: string): SaveEnvelope | undefined {
        const raw = this.storage.get(key);
        if (raw === null) {
            return undefined;
        }
        try {
            const value = JSON.parse(raw) as Partial<SaveEnvelope>;
            const serializedPayload = JSON.stringify(value.payload);
            if (
                !Number.isInteger(value.version)
                || typeof value.updatedAt !== 'number'
                || typeof value.checksum !== 'string'
                || checksum(serializedPayload) !== value.checksum
            ) {
                return undefined;
            }
            return value as SaveEnvelope;
        } catch {
            return undefined;
        }
    }

    private requireSlot(id: string): SaveSlot<unknown> {
        const slot = this.slots.get(id);
        if (!slot) {
            throw new Error(`Save slot "${id}" is not registered.`);
        }
        return slot;
    }

    private key(id: string, suffix: string): string {
        return `${this.namespace}:${id}:${suffix}`;
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('SaveService is disposed.');
        }
    }
}

function cloneJson<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
}

function checksum(value: string): string {
    let hash = 0x811c9dc5;
    for (let index = 0; index < value.length; index += 1) {
        hash ^= value.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193);
    }
    return `00000000${(hash >>> 0).toString(16)}`.slice(-8);
}
