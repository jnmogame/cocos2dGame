import type { Asset, AssetManager } from 'cc';
import { UIPackage } from 'fairygui-cc';
import {
    AssetBundleHandle,
    AssetHandle,
    AssetKey,
    AssetLoadOptions,
    AssetServiceStats,
    IAssetService,
    PreloadOptions,
} from '../assets/app/scripts/core/assets/AssetTypes';
import { LifetimeScope } from '../assets/app/scripts/core/lifecycle/LifetimeScope';
import { Logger } from '../assets/app/scripts/core/logging/Logger';
import {
    defineFairyPackage,
    FairyPackageService,
} from '../assets/app/scripts/presentation/fairy/FairyPackageService';

interface MockRuntimePackage {
    readonly id: string;
    readonly name: string;
    readonly dependencies: readonly {
        readonly id: string;
        readonly name: string;
    }[];
    readonly disposed: boolean;
}

interface MockUIPackageRuntime {
    new (
        id: string,
        name: string,
        dependencies?: readonly { readonly id: string; readonly name: string }[],
    ): MockRuntimePackage;
    setLoader(loader: (
        bundle: unknown,
        path: string,
        complete: (error: unknown, pkg?: MockRuntimePackage) => void,
    ) => void): void;
    reset(): void;
}

const MockUIPackage = UIPackage as unknown as MockUIPackageRuntime;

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

class FakeBundleHandle implements AssetBundleHandle {
    private _disposed = false;

    public constructor(
        public readonly name: string,
        public readonly bundle: AssetManager.Bundle,
        private readonly onDispose: () => void,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.onDispose();
    }
}

class FakeAssetService implements IAssetService {
    public disposed = false;
    public bundleReleases = 0;
    public descriptionReleases: string[] = [];
    private readonly bundle = {
        name: 'fairy-ui',
        release: (path: string) => this.descriptionReleases.push(path),
    } as unknown as AssetManager.Bundle;

    public async acquire<T extends Asset>(
        _key: AssetKey<T>,
        _scope: LifetimeScope,
        _options?: AssetLoadOptions,
    ): Promise<AssetHandle<T>> {
        throw new Error('Not used by FairyPackageService tests.');
    }

    public async preload(
        _keys: readonly AssetKey<Asset>[],
        _scope: LifetimeScope,
        _options?: PreloadOptions,
    ): Promise<void> {}

    public async acquireBundle(
        name: string,
        scope: LifetimeScope,
    ): Promise<AssetBundleHandle> {
        return scope.own(new FakeBundleHandle(name, this.bundle, () => {
            this.bundleReleases += 1;
        }));
    }

    public async loadBundle(): Promise<void> {}
    public unloadBundle(): void {}

    public stats(): AssetServiceStats {
        return { records: 0, pending: 0, references: 0, bundles: 1 };
    }

    public dispose(): void {
        this.disposed = true;
    }
}

async function testCancelledWaiterDoesNotDestroySharedPackage(): Promise<void> {
    MockUIPackage.reset();
    const assets = new FakeAssetService();
    const service = new FairyPackageService(assets, new Logger([]));
    const definition = defineFairyPackage({
        id: 'main',
        bundle: 'fairy-ui',
        path: 'Main',
    });
    let complete: ((
        error: unknown,
        pkg?: MockRuntimePackage,
    ) => void) | undefined;
    let loads = 0;
    MockUIPackage.setLoader((_bundle, _path, callback) => {
        loads += 1;
        complete = callback;
    });

    const cancelledOwner = new LifetimeScope('cancelled-owner');
    const liveOwner = new LifetimeScope('live-owner');
    const cancelled = service.acquire(definition, cancelledOwner);
    const live = service.acquire(definition, liveOwner);
    cancelledOwner.dispose();
    for (let turn = 0; turn < 5 && !complete; turn += 1) {
        await Promise.resolve();
    }
    assert(Boolean(complete), 'mock package load has started');
    complete?.(undefined, new MockUIPackage('pkg-main', 'Main'));

    await expectReject(
        cancelled,
        'cancelled package waiter rejects',
    );
    const handle = await live;
    assert(loads === 1, 'concurrent package acquires share one physical load');
    assert(
        service.stats().packages === 1 && service.stats().references === 1,
        'cancelled waiter cannot destroy a package retained by another waiter',
    );
    handle.dispose();
    assert(service.stats().packages === 0, 'last package handle releases package');
    assert(
        assets.descriptionReleases.length === 1,
        'package description asset is released exactly once',
    );
    liveOwner.dispose();
    service.dispose();
}

async function testDependencyCascadeRelease(): Promise<void> {
    MockUIPackage.reset();
    const assets = new FakeAssetService();
    const service = new FairyPackageService(assets, new Logger([]));
    const paths: string[] = [];
    MockUIPackage.setLoader((_bundle, path, complete) => {
        paths.push(path);
        if (path === 'ui/Main') {
            complete(undefined, new MockUIPackage(
                'pkg-main',
                'Main',
                [{ id: 'pkg-common', name: 'Common' }],
            ));
            return;
        }
        complete(undefined, new MockUIPackage('pkg-common', 'Common'));
    });
    const owner = new LifetimeScope('dependency-owner');
    const handle = await service.acquire(defineFairyPackage({
        id: 'main',
        bundle: 'fairy-ui',
        path: 'ui/Main',
    }), owner);
    assert(
        paths.join(',') === 'ui/Main,ui/Common',
        'package dependencies resolve relative to the owner package',
    );
    assert(
        service.stats().packages === 2 && service.stats().references === 2,
        'owner package retains its dependency closure',
    );
    handle.dispose();
    assert(
        service.stats().packages === 0 && service.stats().references === 0,
        'releasing the owner cascades through dependency package handles',
    );
    assert(
        assets.descriptionReleases.length === 2,
        'dependency cascade releases every package description asset',
    );
    owner.dispose();
    service.dispose();
}

async function run(): Promise<void> {
    await testCancelledWaiterDoesNotDestroySharedPackage();
    await testDependencyCascadeRelease();
    console.log('FairyGUI package concurrency tests passed.');
}

void run().catch((error: unknown) => {
    throw error;
});
