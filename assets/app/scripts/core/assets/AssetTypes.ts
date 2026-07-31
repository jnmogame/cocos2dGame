import { Asset, AssetManager } from 'cc';
import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';

export type AssetConstructor<T extends Asset> = new (...args: any[]) => T;

export interface AssetKey<T extends Asset> {
    readonly bundle: string;
    readonly path: string;
    readonly type: AssetConstructor<T>;
}

export interface RoutedAssetKey<T extends Asset> extends AssetKey<T> {
    readonly routeId: string;
}

export interface AssetHandle<T extends Asset> extends IDisposable {
    readonly asset: T;
    readonly key: AssetKey<T>;
}

export interface AssetBundleHandle extends IDisposable {
    readonly name: string;
    readonly bundle: AssetManager.Bundle;
}

export interface AssetLoadOptions {
    readonly onProgress?: (finished: number, total: number) => void;
}

export interface PreloadOptions {
    readonly onProgress?: (completed: number, total: number) => void;
}

export interface AssetServiceStats {
    readonly records: number;
    readonly pending: number;
    readonly references: number;
    readonly bundles: number;
}

export interface IAssetService extends IDisposable {
    acquire<T extends Asset>(
        key: AssetKey<T>,
        scope: LifetimeScope,
        options?: AssetLoadOptions,
    ): Promise<AssetHandle<T>>;

    preload(
        keys: readonly AssetKey<Asset>[],
        scope: LifetimeScope,
        options?: PreloadOptions,
    ): Promise<void>;

    acquireBundle(
        name: string,
        scope: LifetimeScope,
    ): Promise<AssetBundleHandle>;

    loadBundle(name: string): Promise<void>;
    unloadBundle(name: string): void;
    stats(): AssetServiceStats;
}

export function assetKey<T extends Asset>(
    bundle: string,
    path: string,
    type: AssetConstructor<T>,
): AssetKey<T> {
    return Object.freeze({
        bundle,
        path,
        type,
    });
}

export function routedAssetKey<T extends Asset>(
    key: AssetKey<T>,
    routeId: string,
): Readonly<RoutedAssetKey<T>> {
    if (!routeId.trim()) {
        throw new Error('Routed asset key requires a non-empty route id.');
    }
    return Object.freeze({
        ...key,
        routeId,
    });
}
