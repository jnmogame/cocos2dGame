import type { Asset } from 'cc';
import {
    AssetBundleHandle,
    AssetHandle,
    AssetKey,
    AssetLoadOptions,
    AssetServiceStats,
    IAssetService,
    PreloadOptions,
} from '../assets/app/scripts/core/assets/AssetTypes';
import { TypedEventBus } from '../assets/app/scripts/core/events/TypedEventBus';
import { LifetimeScope } from '../assets/app/scripts/core/lifecycle/LifetimeScope';
import {
    SceneFlowEvents,
    SceneFlowService,
} from '../assets/app/scripts/core/scene/SceneFlowService';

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

class UnusedAssets implements IAssetService {
    public disposed = false;

    public async acquire<T extends Asset>(
        _key: AssetKey<T>,
        _scope: LifetimeScope,
        _options?: AssetLoadOptions,
    ): Promise<AssetHandle<T>> {
        throw new Error('Not used.');
    }

    public async preload(
        _keys: readonly AssetKey<Asset>[],
        _scope: LifetimeScope,
        _options?: PreloadOptions,
    ): Promise<void> {}

    public async acquireBundle(): Promise<AssetBundleHandle> {
        throw new Error('Not used.');
    }

    public async loadBundle(): Promise<void> {}
    public unloadBundle(): void {}
    public stats(): AssetServiceStats {
        return { records: 0, pending: 0, references: 0, bundles: 0 };
    }
    public dispose(): void {
        this.disposed = true;
    }
}

async function testRecoverableLogicalFailure(): Promise<void> {
    const appScope = new LifetimeScope('scene-app');
    const events = new TypedEventBus<SceneFlowEvents>();
    const scene = new SceneFlowService(appScope, new UnusedAssets(), events);
    let activeDisposed = false;
    let failure: SceneFlowEvents['scene/change-failed'] | undefined;
    events.on('scene/change-failed', (event) => {
        failure = event;
    });
    scene.register({
        id: 'home',
        install: (scope) => {
            scope.defer(() => { activeDisposed = true; });
        },
    });
    scene.register({
        id: 'broken-logical',
        install: () => {
            throw new Error('expected logical install failure');
        },
    });
    await scene.go('home');
    await expectReject(
        scene.go('broken-logical'),
        'logical route installation failure rejects navigation',
    );
    assert(scene.currentRoute === 'home', 'logical failure restores previous route');
    assert(!activeDisposed, 'logical failure preserves previous route scope');
    assert(
        failure?.recoverable === true && failure.sceneCommitted === false,
        'logical failure is classified as recoverable',
    );
    scene.dispose();
    events.dispose();
    appScope.dispose();
}

async function testCommittedSceneFailureIsFatal(): Promise<void> {
    const appScope = new LifetimeScope('physical-scene-app');
    const events = new TypedEventBus<SceneFlowEvents>();
    const scene = new SceneFlowService(appScope, new UnusedAssets(), events);
    let previousDisposed = false;
    let failure: SceneFlowEvents['scene/change-failed'] | undefined;
    events.on('scene/change-failed', (event) => {
        failure = event;
    });
    scene.register({
        id: 'home',
        install: (scope) => {
            scope.defer(() => { previousDisposed = true; });
        },
    });
    scene.register({
        id: 'broken-physical',
        sceneName: 'Battle',
        install: () => {
            throw new Error('expected post-scene install failure');
        },
    });
    await scene.go('home');
    await expectReject(
        scene.go('broken-physical'),
        'post-scene route installation failure rejects navigation',
    );
    assert(previousDisposed, 'physical scene commit disposes previous route scope');
    assert(scene.currentRoute === undefined, 'fatal transition exposes no false route');
    assert(
        failure?.recoverable === false && failure.sceneCommitted === true,
        'post-commit failure is classified as physically irreversible',
    );
    scene.dispose();
    events.dispose();
    appScope.dispose();
}

async function testScopedRouteRegistration(): Promise<void> {
    const appScope = new LifetimeScope('route-registration-app');
    const featureScope = appScope.createChild('feature');
    const events = new TypedEventBus<SceneFlowEvents>();
    const scene = new SceneFlowService(appScope, new UnusedAssets(), events);
    let disposed = false;
    scene.register({
        id: 'feature-route',
        install: (scope) => {
            scope.defer(() => { disposed = true; });
        },
    }, featureScope);
    await scene.go('feature-route');
    featureScope.dispose();
    assert(disposed, 'feature route scope is disposed when registration owner exits');
    assert(
        scene.currentRoute === undefined,
        'unregistering an active feature route clears logical scene state',
    );
    scene.dispose();
    events.dispose();
    appScope.dispose();
}

async function testGeneratedSceneCatalogConfiguration(): Promise<void> {
    const appScope = new LifetimeScope('generated-scenes-app');
    const catalogScope = appScope.createChild('generated-scenes');
    const featureScope = appScope.createChild('feature-hooks');
    const events = new TypedEventBus<SceneFlowEvents>();
    const scene = new SceneFlowService(appScope, new UnusedAssets(), events);
    const mainMenu = {
        id: 'scene/main-menu',
    } as const;
    let installed = false;

    scene.registerCatalog([mainMenu], catalogScope);
    scene.configure(mainMenu, {
        install: () => {
            installed = true;
        },
    }, featureScope);
    await scene.go(mainMenu);

    assert(installed, 'Feature configures an auto-registered generated Scene');
    assert(
        scene.currentRoute === mainMenu.id,
        'generated Scene descriptor navigates without manually reading .id',
    );
    scene.dispose();
    events.dispose();
    appScope.dispose();
}

async function run(): Promise<void> {
    await testRecoverableLogicalFailure();
    await testCommittedSceneFailureIsFatal();
    await testScopedRouteRegistration();
    await testGeneratedSceneCatalogConfiguration();
    console.log('Scene flow recovery tests passed.');
}

void run().catch((error: unknown) => {
    throw error;
});
