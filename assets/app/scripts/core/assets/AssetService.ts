import {
    Asset,
    AssetManager,
    assetManager,
} from 'cc';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import {
    AssetBundleHandle,
    AssetHandle,
    AssetKey,
    AssetLoadOptions,
    AssetServiceStats,
    IAssetService,
    PreloadOptions,
} from './AssetTypes';

interface AssetRecord<T extends Asset> {
    readonly id: string;
    readonly key: AssetKey<T>;
    promise: Promise<T>;
    asset?: T;
    references: number;
}

class ManagedAssetHandle<T extends Asset> implements AssetHandle<T> {
    private _disposed = false;

    public constructor(
        public readonly key: AssetKey<T>,
        public readonly asset: T,
        private readonly release: () => void,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.release();
    }
}

class ManagedBundleHandle implements AssetBundleHandle {
    private _disposed = false;

    public constructor(
        public readonly name: string,
        public readonly bundle: AssetManager.Bundle,
        private readonly release: () => void,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.release();
    }
}

/**
 * Reference-safe facade over Creator's AssetManager. Only dynamically loaded
 * assets should pass through this service.
 */
export class AssetService implements IAssetService {
    private readonly records = new Map<string, AssetRecord<Asset>>();
    private readonly bundlePromises = new Map<string, Promise<AssetManager.Bundle>>();
    private readonly bundleReferences = new Map<string, number>();
    private readonly pinnedBundles = new Set<string>();
    private _disposed = false;

    public get disposed(): boolean {
        return this._disposed;
    }

    public async acquire<T extends Asset>(
        key: AssetKey<T>,
        scope: LifetimeScope,
        options: AssetLoadOptions = {},
    ): Promise<AssetHandle<T>> {
        this.assertActive();
        scope.disposed && this.throwDisposedScope(scope);

        const record = this.getOrCreateRecord(key, options);
        record.references += 1;
        let referenceHeld = true;
        const releaseReference = () => {
            if (!referenceHeld) {
                return;
            }
            referenceHeld = false;
            this.release(record);
        };

        try {
            const asset = await record.promise;
            if (this._disposed) {
                throw new Error('AssetService was disposed while loading an asset.');
            }
            if (scope.disposed) {
                this.throwDisposedScope(scope);
            }

            const handle = new ManagedAssetHandle(key, asset, releaseReference);
            return scope.own(handle);
        } catch (error: unknown) {
            releaseReference();
            throw error;
        }
    }

    public async preload(
        keys: readonly AssetKey<Asset>[],
        scope: LifetimeScope,
        options: PreloadOptions = {},
    ): Promise<void> {
        this.assertActive();
        scope.disposed && this.throwDisposedScope(scope);
        let completed = 0;
        const total = keys.length;
        options.onProgress?.(completed, total);

        const bundles = new Map<string, AssetManager.Bundle>();
        await Promise.all(Array.from(new Set(keys.map((key) => key.bundle)))
            .map(async (bundleName) => {
                const handle = await this.acquireBundle(bundleName, scope);
                bundles.set(bundleName, handle.bundle);
            }));
        scope.disposed && this.throwDisposedScope(scope);

        await Promise.all(keys.map(async (key) => {
            const bundle = bundles.get(key.bundle);
            if (!bundle) {
                throw new Error(
                    `Preload bundle "${key.bundle}" was not acquired.`,
                );
            }
            await new Promise<void>((resolve, reject) => {
                bundle.preload(key.path, key.type, (error: Error | null) => {
                    if (error) {
                        reject(error);
                        return;
                    }
                    resolve();
                });
            });
            completed += 1;
            options.onProgress?.(completed, total);
        }));
    }

    public async acquireBundle(
        name: string,
        scope: LifetimeScope,
    ): Promise<AssetBundleHandle> {
        this.assertActive();
        scope.disposed && this.throwDisposedScope(scope);

        this.bundleReferences.set(
            name,
            (this.bundleReferences.get(name) ?? 0) + 1,
        );
        let referenceHeld = true;
        const releaseReference = () => {
            if (!referenceHeld) {
                return;
            }
            referenceHeld = false;
            this.releaseBundle(name);
        };

        try {
            const bundle = await this.getBundle(name);
            if (this._disposed) {
                throw new Error('AssetService was disposed while loading a bundle.');
            }
            if (scope.disposed) {
                this.throwDisposedScope(scope);
            }
            return scope.own(new ManagedBundleHandle(
                name,
                bundle,
                releaseReference,
            ));
        } catch (error: unknown) {
            releaseReference();
            throw error;
        }
    }

    public async loadBundle(name: string): Promise<void> {
        this.assertActive();
        this.pinnedBundles.add(name);
        try {
            await this.getBundle(name);
        } catch (error: unknown) {
            this.pinnedBundles.delete(name);
            throw error;
        }
    }

    public unloadBundle(name: string): void {
        this.assertActive();
        this.pinnedBundles.delete(name);
        const liveRecord = Array.from(this.records.values()).find(
            (record) => record.key.bundle === name && record.references > 0,
        );
        if (liveRecord) {
            this.pinnedBundles.add(name);
            throw new Error(
                `Cannot unload bundle "${name}"; asset "${liveRecord.key.path}" is still in use.`,
            );
        }
        if ((this.bundleReferences.get(name) ?? 0) > 0) {
            this.pinnedBundles.add(name);
            throw new Error(
                `Cannot unload bundle "${name}"; scoped bundle handles are still in use.`,
            );
        }

        this.removeBundle(name);
    }

    public stats(): AssetServiceStats {
        const values = Array.from(this.records.values());
        return {
            records: values.length,
            pending: values.filter((record) => record.asset === undefined).length,
            references: values.reduce((total, record) => total + record.references, 0),
            bundles: this.bundlePromises.size,
        };
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;

        for (const record of this.records.values()) {
            if (record.asset?.isValid) {
                assetManager.releaseAsset(record.asset);
            }
        }
        this.records.clear();
        for (const name of Array.from(this.bundlePromises.keys())) {
            const bundle = assetManager.getBundle(name);
            if (bundle) {
                assetManager.removeBundle(bundle);
            }
        }
        this.bundlePromises.clear();
        this.bundleReferences.clear();
        this.pinnedBundles.clear();
    }

    private getOrCreateRecord<T extends Asset>(
        key: AssetKey<T>,
        options: AssetLoadOptions,
    ): AssetRecord<T> {
        const id = this.getRecordId(key);
        const existing = this.records.get(id) as AssetRecord<T> | undefined;
        if (existing) {
            return existing;
        }

        const record = {
            id,
            key,
            references: 0,
        } as AssetRecord<T>;
        record.promise = this.loadAsset(key, options)
            .then((asset) => {
                record.asset = asset;
                if (record.references === 0) {
                    this.releaseIfUnreferenced(record);
                }
                return asset;
            })
            .catch((error: unknown) => {
                this.records.delete(id);
                throw error;
            });
        this.records.set(id, record as AssetRecord<Asset>);
        return record;
    }

    private async loadAsset<T extends Asset>(
        key: AssetKey<T>,
        options: AssetLoadOptions,
    ): Promise<T> {
        const bundle = await this.getBundle(key.bundle);
        return new Promise<T>((resolve, reject) => {
            const complete = (error: Error | null, asset: T) => {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(asset);
            };
            if (options.onProgress) {
                bundle.load(
                    key.path,
                    key.type,
                    (finished, total) => options.onProgress?.(finished, total),
                    complete,
                );
            } else {
                bundle.load(key.path, key.type, complete);
            }
        });
    }

    private getBundle(name: string): Promise<AssetManager.Bundle> {
        const loaded = assetManager.getBundle(name);
        if (loaded) {
            return Promise.resolve(loaded);
        }

        const pending = this.bundlePromises.get(name);
        if (pending) {
            return pending;
        }

        const promise = new Promise<AssetManager.Bundle>((resolve, reject) => {
            assetManager.loadBundle(name, (error, bundle) => {
                if (error) {
                    reject(error);
                    return;
                }
                if (this._disposed) {
                    assetManager.removeBundle(bundle);
                    reject(new Error(
                        `AssetService was disposed while loading bundle "${name}".`,
                    ));
                    return;
                }
                resolve(bundle);
            });
        }).catch((error: unknown) => {
            this.bundlePromises.delete(name);
            throw error;
        });
        this.bundlePromises.set(name, promise);
        return promise;
    }

    private release<T extends Asset>(record: AssetRecord<T>): void {
        record.references = Math.max(0, record.references - 1);
        this.releaseIfUnreferenced(record);
    }

    private releaseIfUnreferenced<T extends Asset>(record: AssetRecord<T>): void {
        if (record.references > 0) {
            return;
        }
        if (!record.asset) {
            if (!this.records.has(record.id)) {
                this.tryUnloadBundle(record.key.bundle);
            }
            return;
        }

        this.records.delete(record.id);
        if (record.asset.isValid) {
            assetManager.releaseAsset(record.asset);
        }
        this.tryUnloadBundle(record.key.bundle);
    }

    private releaseBundle(name: string): void {
        const references = Math.max(
            0,
            (this.bundleReferences.get(name) ?? 0) - 1,
        );
        if (references === 0) {
            this.bundleReferences.delete(name);
        } else {
            this.bundleReferences.set(name, references);
        }
        this.tryUnloadBundle(name);
    }

    private tryUnloadBundle(name: string): void {
        if (this.pinnedBundles.has(name)) {
            return;
        }
        if ((this.bundleReferences.get(name) ?? 0) > 0) {
            return;
        }
        const hasLiveAssets = Array.from(this.records.values()).some(
            (record) => record.key.bundle === name && record.references > 0,
        );
        if (!hasLiveAssets) {
            this.removeBundle(name);
        }
    }

    private removeBundle(name: string): void {
        // A bundle that was already present before getBundle() is borrowed,
        // not owned. Never unload engine/external bundles on their behalf.
        if (!this.bundlePromises.has(name)) {
            return;
        }
        const bundle = assetManager.getBundle(name);
        if (bundle) {
            assetManager.removeBundle(bundle);
        }
        this.bundlePromises.delete(name);
    }

    private getRecordId<T extends Asset>(key: AssetKey<T>): string {
        return `${key.bundle}:${key.path}:${key.type.name}`;
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('AssetService is disposed.');
        }
    }

    private throwDisposedScope(scope: LifetimeScope): never {
        throw new Error(`Cannot acquire an asset for disposed scope "${scope.name}".`);
    }
}
