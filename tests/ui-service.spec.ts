import { Node } from 'cc';
import { LifetimeScope } from '../assets/app/scripts/core/lifecycle/LifetimeScope';
import {
    IUIRenderBridge,
    UIRenderMount,
    UIRenderPlacement,
    UILayer,
    UIView,
} from '../assets/app/scripts/core/ui/UIContracts';
import { UIService } from '../assets/app/scripts/core/ui/UIService';
import { defineUIContract } from
    '../assets/app/scripts/core/ui/ScopedUI';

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

class TestMount implements UIRenderMount {
    private _disposed = false;

    public constructor(
        public readonly node: Node,
        private currentOrder: number,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public get order(): number {
        return this.currentOrder;
    }

    public bringToFront(): void {}

    public setOrder(order: number): void {
        this.currentOrder = order;
    }

    public dispose(): void {
        this._disposed = true;
    }
}

class TestBridge implements IUIRenderBridge {
    public mounts = 0;

    public mountNative(
        node: Node,
        placement: UIRenderPlacement,
    ): UIRenderMount {
        this.mounts += 1;
        return new TestMount(node, placement.order);
    }
}

async function testOpenRollback(): Promise<void> {
    const appScope = new LifetimeScope('ui-rollback');
    const errors: unknown[] = [];
    const service = new UIService(
        new TestBridge(),
        appScope,
        (_message, error) => errors.push(error),
    );
    let shouldFail = true;
    let lastNode: Node | undefined;
    service.register<void, void>({
        id: 'window/rollback',
        layer: UILayer.Window,
        mode: 'multiple',
        cache: 'none',
        create: () => {
            const node = new Node('rollback');
            lastNode = node;
            return {
                node,
                onOpen: () => {
                    if (shouldFail) {
                        throw new Error('expected open failure');
                    }
                },
            };
        },
    });
    const owner = new LifetimeScope('rollback-owner');
    await expectReject(
        service.open('window/rollback', undefined, owner),
        'failed open hook rejects the transaction',
    );
    assert(lastNode?.isValid === false, 'failed UI transaction destroys its view');

    shouldFail = false;
    const handle = await service.open<void, void>(
        'window/rollback',
        undefined,
        owner,
    );
    assert(!handle.disposed, 'route remains usable after a rolled-back open');
    handle.close();
    owner.dispose();
    service.dispose();
    appScope.dispose();
    assert(errors.length === 0, 'transaction rollback does not emit cleanup errors');
}

async function testSingletonConcurrency(): Promise<void> {
    const appScope = new LifetimeScope('ui-singleton');
    const service = new UIService(new TestBridge(), appScope);
    let createCount = 0;
    let releaseCreate!: () => void;
    const gate = new Promise<void>((resolve) => {
        releaseCreate = resolve;
    });
    service.register<number, void>({
        id: 'window/singleton',
        layer: UILayer.Window,
        mode: 'singleton',
        cache: 'none',
        create: async () => {
            createCount += 1;
            await gate;
            return { node: new Node('singleton') };
        },
    });
    const firstOwner = new LifetimeScope('first-owner');
    const secondOwner = new LifetimeScope('second-owner');
    const first = service.open<number, void>(
        'window/singleton',
        1,
        firstOwner,
    );
    const second = service.open<number, void>(
        'window/singleton',
        2,
        secondOwner,
    );
    releaseCreate();
    const [firstHandle, secondHandle] = await Promise.all([first, second]);
    assert(createCount === 1, 'concurrent singleton opens share one creation');
    assert(
        firstHandle.routeId === secondHandle.routeId,
        'concurrent singleton opens resolve to one live route',
    );
    assert(
        service.isOpen('window/singleton'),
        'singleton remains open while owners are alive',
    );
    secondOwner.dispose();
    assert(
        !firstHandle.disposed && service.isOpen('window/singleton'),
        'releasing one singleton owner keeps the shared instance alive',
    );
    firstOwner.dispose();
    assert(
        firstHandle.disposed && !service.isOpen('window/singleton'),
        'releasing the last singleton owner closes the shared instance',
    );
    service.dispose();
    appScope.dispose();
}

async function testInstanceCache(): Promise<void> {
    const appScope = new LifetimeScope('ui-cache');
    const service = new UIService(new TestBridge(), appScope);
    let creates = 0;
    let mounts = 0;
    let unmounts = 0;
    let onCreates = 0;
    service.register<void, void>({
        id: 'window/cache',
        layer: UILayer.Window,
        mode: 'singleton',
        cache: 'instance',
        create: (): UIView<void> => {
            creates += 1;
            return {
                node: new Node('cached'),
                mount: () => { mounts += 1; },
                unmount: () => { unmounts += 1; },
                onCreate: () => { onCreates += 1; },
            };
        },
    });
    const firstOwner = new LifetimeScope('cache-first');
    const first = await service.open<void, void>(
        'window/cache',
        undefined,
        firstOwner,
    );
    first.close();
    const secondOwner = new LifetimeScope('cache-second');
    const second = await service.open<void, void>(
        'window/cache',
        undefined,
        secondOwner,
    );
    assert(creates === 1, 'instance cache reuses the created view');
    assert(onCreates === 1, 'cached view onCreate runs exactly once');
    assert(mounts === 2 && unmounts === 1, 'cached view detaches and remounts');
    second.close();
    firstOwner.dispose();
    secondOwner.dispose();
    service.dispose();
    appScope.dispose();
}

async function testUnregisterCancelsPendingOpen(): Promise<void> {
    const appScope = new LifetimeScope('ui-unregister');
    const service = new UIService(new TestBridge(), appScope);
    let releaseCreate!: () => void;
    const gate = new Promise<void>((resolve) => {
        releaseCreate = resolve;
    });
    let node: Node | undefined;
    const registration = service.register<void, void>({
        id: 'window/pending',
        layer: UILayer.Window,
        mode: 'multiple',
        cache: 'none',
        create: async () => {
            await gate;
            node = new Node('pending');
            return { node };
        },
    });
    const owner = new LifetimeScope('pending-owner');
    const opening = service.open<void, void>(
        'window/pending',
        undefined,
        owner,
    );
    registration.dispose();
    releaseCreate();
    await expectReject(
        opening,
        'unregistering a route rejects its pending open',
    );
    assert(node?.isValid === false, 'cancelled pending open releases its view');
    owner.dispose();
    service.dispose();
    appScope.dispose();
}

async function testScopedTypedUIFacade(): Promise<void> {
    interface InventoryParams {
        readonly category: string;
    }
    type InventoryResult = string;

    const appScope = new LifetimeScope('ui-scoped-facade');
    const ownerScope = appScope.createChild('inventory-scene');
    const service = new UIService(new TestBridge(), appScope);
    let openedCategory = '';
    const route = {
        id: 'ui/inventory',
        layer: UILayer.Window,
        mode: 'singleton' as const,
        cache: 'none' as const,
        create: (): UIView<InventoryParams> => ({
            node: new Node('inventory'),
            onOpen: (params) => {
                openedCategory = params.category;
            },
        }),
    };
    service.register<InventoryParams, InventoryResult>(route, appScope);
    const contract = defineUIContract<InventoryParams, InventoryResult>(route);
    const inventoryUI = service.scoped(ownerScope).bind(contract);

    assert(!inventoryUI.isOpen(), 'scoped UI reports its initial closed state');
    const handle = await inventoryUI.open({ category: 'equipment' });
    assert(openedCategory === 'equipment', 'scoped UI forwards typed params');
    assert(inventoryUI.isOpen(), 'scoped UI reports its live route');
    assert(inventoryUI.close('sword'), 'scoped UI closes without retaining a handle');
    assert(
        await handle.result === 'sword',
        'scoped UI close forwards the typed result',
    );
    assert(!inventoryUI.isOpen(), 'scoped UI reports the closed state');

    ownerScope.dispose();
    service.dispose();
    appScope.dispose();
}

async function run(): Promise<void> {
    await testOpenRollback();
    await testSingletonConcurrency();
    await testInstanceCache();
    await testUnregisterCancelsPendingOpen();
    await testScopedTypedUIFacade();
    console.log('UI service transaction tests passed.');
}

void run().catch((error: unknown) => {
    throw error;
});
