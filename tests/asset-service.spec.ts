import {
    Asset,
    assetManager,
} from 'cc';
import type { AssetManager } from 'cc';
import { AssetService } from '../assets/app/scripts/core/assets/AssetService';
import { assetKey } from '../assets/app/scripts/core/assets/AssetTypes';
import { LifetimeScope } from '../assets/app/scripts/core/lifecycle/LifetimeScope';

interface MockAssetManagerRuntime {
    readonly releasedAssets: readonly Asset[];
    readonly removedBundles: readonly AssetManager.Bundle[];
    reset(): void;
    addBundle(bundle: AssetManager.Bundle): void;
    setBundleLoader(loader: (
        name: string,
        complete: (
            error: Error | null,
            bundle?: AssetManager.Bundle,
        ) => void,
    ) => void): void;
}

const mockAssetManager = assetManager as unknown as MockAssetManagerRuntime;

class TestAsset extends Asset {}

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

async function expectReject(
    operation: Promise<unknown>,
    message: string,
): Promise<void> {
    try {
        await operation;
    } catch {
        return;
    }
    throw new Error(`Assertion failed: ${message}`);
}

interface ControlledBundle {
    readonly bundle: AssetManager.Bundle;
    completeAsset(error: Error | null, asset?: TestAsset): void;
}

function createControlledBundle(name: string): ControlledBundle {
    let completeAsset: (error: Error | null, asset: TestAsset) => void =
        () => {
            throw new Error('Asset load has not started.');
        };
    const bundle = {
        name,
        load: (
            _path: string,
            _type: unknown,
            ...callbacks: unknown[]
        ) => {
            completeAsset = callbacks[callbacks.length - 1] as (
                error: Error | null,
                asset: TestAsset,
            ) => void;
        },
        preload: (
            _path: string,
            _type: unknown,
            complete: (error: Error | null) => void,
        ) => complete(null),
        release: () => undefined,
    } as unknown as AssetManager.Bundle;
    return {
        bundle,
        completeAsset: (error, asset) => completeAsset(
            error,
            asset as TestAsset,
        ),
    };
}

async function waitForLoadStart(): Promise<void> {
    for (let turn = 0; turn < 4; turn += 1) {
        await Promise.resolve();
    }
}

async function testConcurrentAcquireCancellation(): Promise<void> {
    mockAssetManager.reset();
    const controlled = createControlledBundle('game');
    mockAssetManager.setBundleLoader((_name, complete) => {
        complete(null, controlled.bundle);
    });
    const service = new AssetService();
    const key = assetKey('game', 'units/hero', TestAsset);
    const cancelledOwner = new LifetimeScope('asset-cancelled');
    const liveOwner = new LifetimeScope('asset-live');
    const cancelled = service.acquire(key, cancelledOwner);
    const live = service.acquire(key, liveOwner);
    cancelledOwner.dispose();
    await waitForLoadStart();
    const asset = new TestAsset();
    controlled.completeAsset(null, asset);
    await expectReject(cancelled, 'cancelled asset waiter rejects');
    const handle = await live;
    assert(handle.asset === asset, 'live waiter receives the shared asset');
    assert(
        service.stats().records === 1 && service.stats().references === 1,
        'cancelled waiter releases only its own asset reference',
    );
    handle.dispose();
    assert(
        mockAssetManager.releasedAssets.length === 1,
        'last asset handle releases the dynamic asset exactly once',
    );
    assert(
        mockAssetManager.removedBundles.length === 1,
        'unreferenced bundle is removed after the last asset release',
    );
    liveOwner.dispose();
    service.dispose();
}

async function testScopedPreloadBundle(): Promise<void> {
    mockAssetManager.reset();
    const controlled = createControlledBundle('game');
    mockAssetManager.setBundleLoader((_name, complete) => {
        complete(null, controlled.bundle);
    });
    const service = new AssetService();
    const scope = new LifetimeScope('preload');
    await service.preload(
        [assetKey('game', 'units/hero', TestAsset)],
        scope,
    );
    assert(
        service.stats().bundles === 1,
        'preload retains its bundle through the caller scope',
    );
    scope.dispose();
    assert(
        mockAssetManager.removedBundles.length === 1,
        'disposing preload scope releases its bundle',
    );
    service.dispose();
}

async function testBorrowedBundleIsNotRemoved(): Promise<void> {
    mockAssetManager.reset();
    const controlled = createControlledBundle('external');
    mockAssetManager.addBundle(controlled.bundle);
    const service = new AssetService();
    const scope = new LifetimeScope('external-bundle');
    const acquiring = service.acquire(
        assetKey('external', 'shared/icon', TestAsset),
        scope,
    );
    await waitForLoadStart();
    controlled.completeAsset(null, new TestAsset());
    const handle = await acquiring;
    handle.dispose();
    assert(
        mockAssetManager.removedBundles.length === 0,
        'AssetService never removes a bundle it did not load',
    );
    scope.dispose();
    service.dispose();
}

async function run(): Promise<void> {
    await testConcurrentAcquireCancellation();
    await testScopedPreloadBundle();
    await testBorrowedBundleIsNotRemoved();
    console.log('Asset service ownership tests passed.');
}

void run().catch((error: unknown) => {
    throw error;
});
