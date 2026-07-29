import { DisposableAction, IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';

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

interface SaveCandidate {
    readonly source: 'main' | 'temp' | 'backup';
    readonly envelope: SaveEnvelope;
}

export class SaveRecoveryError extends Error {
    public constructor(
        public readonly slotId: string,
        public readonly failures: readonly unknown[],
    ) {
        super(
            `Save slot "${slotId}" has data, but no candidate could be `
            + 'migrated and validated.',
        );
        this.name = 'SaveRecoveryError';
    }
}

export interface SaveServiceStats {
    readonly slots: number;
    readonly cachedSlots: number;
    readonly pendingWrites: number;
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

    public stats(): SaveServiceStats {
        return {
            slots: this.slots.size,
            cachedSlots: this.cache.size,
            pendingWrites: this.queues.size,
        };
    }

    public register<T>(
        slot: SaveSlot<T>,
        ownerScope?: LifetimeScope,
    ): IDisposable {
        this.assertActive();
        if (!/^[a-z0-9][a-z0-9._-]{0,63}$/i.test(slot.id)) {
            throw new Error(
                'Save slot id must contain 1-64 letters, digits, dots, dashes or underscores.',
            );
        }
        if (slot.version < 1 || !Number.isInteger(slot.version)) {
            throw new Error(`Save slot "${slot.id}" has an invalid version.`);
        }
        if (this.slots.has(slot.id)) {
            throw new Error(`Save slot "${slot.id}" is already registered.`);
        }
        const migrationSources = new Set<number>();
        for (const migration of slot.migrations ?? []) {
            if (!Number.isInteger(migration.from)
                || !Number.isInteger(migration.to)
                || migration.from < 1
                || migration.to <= migration.from
                || migration.to > slot.version) {
                throw new Error(
                    `Save slot "${slot.id}" has an invalid migration `
                    + `${migration.from} -> ${migration.to}.`,
                );
            }
            if (migrationSources.has(migration.from)) {
                throw new Error(
                    `Save slot "${slot.id}" has duplicate migrations from `
                    + `version ${migration.from}.`,
                );
            }
            migrationSources.add(migration.from);
        }
        this.slots.set(slot.id, slot as SaveSlot<unknown>);
        const registered = slot as SaveSlot<unknown>;
        const registration = new DisposableAction(() => {
            if (this.slots.get(slot.id) !== registered) {
                return;
            }
            this.slots.delete(slot.id);
            this.cache.delete(slot.id);
        });
        return ownerScope?.own(registration) ?? registration;
    }

    public load<T>(slot: SaveSlot<T>): T {
        this.assertActive();
        this.requireRegistered(slot);
        const failures: unknown[] = [];
        const candidates: SaveCandidate[] = [];
        for (const source of ['main', 'temp', 'backup'] as const) {
            const raw = this.storage.get(this.key(slot.id, source));
            if (raw === null) {
                continue;
            }
            try {
                candidates.push({
                    source,
                    envelope: this.parseEnvelope(raw, source),
                });
            } catch (error: unknown) {
                failures.push(error);
            }
        }
        candidates.sort(
            (left, right) => right.envelope.updatedAt - left.envelope.updatedAt,
        );

        let value: T | undefined;
        let loaded = false;
        if (candidates.length === 0 && failures.length === 0) {
            value = slot.validate(slot.createDefault());
            loaded = true;
        } else {
            for (const candidate of candidates) {
                try {
                    value = this.migrateAndValidate(slot, candidate.envelope);
                    loaded = true;
                    break;
                } catch (error: unknown) {
                    failures.push(error);
                }
            }
            if (!loaded) {
                throw new SaveRecoveryError(slot.id, failures);
            }
        }
        const cloned = cloneJson(value as T);
        this.cache.set(slot.id, cloned);
        return cloneJson(cloned);
    }

    public get<T>(slot: SaveSlot<T>): T {
        this.assertActive();
        this.requireRegistered(slot);
        if (!this.cache.has(slot.id)) {
            return this.load(slot);
        }
        return cloneJson(this.cache.get(slot.id) as T);
    }

    public async save<T>(slot: SaveSlot<T>, value: T): Promise<void> {
        this.assertActive();
        this.requireRegistered(slot);
        const validated = slot.validate(cloneJson(value));
        await this.enqueue(slot.id, () => {
            this.requireRegistered(slot);
            this.writeValidated(slot, validated);
        });
    }

    public async update<T>(
        slot: SaveSlot<T>,
        mutate: (draft: T) => void,
    ): Promise<T> {
        this.assertActive();
        this.requireRegistered(slot);
        return this.enqueue(slot.id, () => {
            this.requireRegistered(slot);
            const draft = this.get(slot);
            mutate(draft);
            const validated = slot.validate(cloneJson(draft));
            this.writeValidated(slot, validated);
            return cloneJson(validated);
        });
    }

    public async reset<T>(slot: SaveSlot<T>): Promise<T> {
        this.assertActive();
        this.requireRegistered(slot);
        return this.enqueue(slot.id, () => {
            this.requireRegistered(slot);
            this.storage.remove(this.key(slot.id, 'main'));
            this.storage.remove(this.key(slot.id, 'temp'));
            this.storage.remove(this.key(slot.id, 'backup'));
            const value = slot.validate(slot.createDefault());
            this.cache.set(slot.id, cloneJson(value));
            return cloneJson(value);
        });
    }

    /**
     * Waits for all writes accepted before this call. Invoke from platform
     * background/quit handling before disposing the application.
     */
    public async flush(): Promise<void> {
        await Promise.all(Array.from(this.queues.values()));
    }

    public dispose(): void {
        this._disposed = true;
        this.slots.clear();
        this.cache.clear();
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

    private writeValidated<T>(slot: SaveSlot<T>, validated: T): void {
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
    }

    private enqueue<T>(
        slotId: string,
        operation: () => T | Promise<T>,
    ): Promise<T> {
        const previous = this.queues.get(slotId);
        let result: Promise<T>;
        if (previous) {
            result = previous.then(() => {
                this.assertActive();
                return operation();
            });
        } else {
            try {
                this.assertActive();
                result = Promise.resolve(operation());
            } catch (error: unknown) {
                result = Promise.reject(error);
            }
        }
        const tail = result.then(
            () => undefined,
            () => undefined,
        );
        this.queues.set(slotId, tail);
        tail.then(() => {
            if (this.queues.get(slotId) === tail) {
                this.queues.delete(slotId);
            }
        });
        return result;
    }

    private parseEnvelope(raw: string, source: string): SaveEnvelope {
        try {
            const value = JSON.parse(raw) as Partial<SaveEnvelope>;
            const serializedPayload = JSON.stringify(value.payload);
            if (
                !Number.isInteger(value.version)
                || typeof value.updatedAt !== 'number'
                || typeof value.checksum !== 'string'
                || checksum(serializedPayload) !== value.checksum
            ) {
                throw new Error(`Save candidate "${source}" failed integrity checks.`);
            }
            return value as SaveEnvelope;
        } catch (error: unknown) {
            if (error instanceof Error
                && error.message.indexOf('failed integrity checks') >= 0) {
                throw error;
            }
            throw new Error(`Save candidate "${source}" is not valid JSON.`);
        }
    }

    private requireRegistered<T>(slot: SaveSlot<T>): void {
        if (this.slots.get(slot.id) !== slot) {
            throw new Error(
                `Save slot "${slot.id}" is not the registered definition.`,
            );
        }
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
