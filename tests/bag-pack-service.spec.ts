import {
    LifetimeScope,
} from '../assets/app/scripts/core/lifecycle/LifetimeScope';
import {
    SaveService,
    type StorageAdapter,
} from '../assets/app/scripts/core/save/SaveService';
import {
    BAG_PACK_SAVE,
    BagPackService,
} from '../assets/app/scripts/features/bag-pack/BagPackService';

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

class MemoryStorage implements StorageAdapter {
    private readonly values = new Map<string, string>();

    public get(key: string): string | null {
        return this.values.has(key) ? this.values.get(key)! : null;
    }

    public set(key: string, value: string): void {
        this.values.set(key, value);
    }

    public remove(key: string): void {
        this.values.delete(key);
    }
}

async function main(): Promise<void> {
    const scope = new LifetimeScope('bag-pack-test');
    const save = new SaveService(new MemoryStorage(), 'test');
    scope.own(save);
    save.register(BAG_PACK_SAVE, scope);

    const bag = new BagPackService(save);
    assert(bag.getItems().length === 3, 'default seed has 3 items');

    const stacked = await bag.addItem({
        itemId: 'potion',
        count: 2,
        quality: 2,
    });
    assert(stacked.ok, 'stack add succeeds');
    if (stacked.ok) {
        const potion = stacked.items.find((item) => item.itemId === 'potion');
        assert(potion?.count === 5, 'potion stacks to 5');
    }

    const used = await bag.useItem('seed-potion');
    assert(used.ok, 'use succeeds');
    if (used.ok) {
        const potion = used.items.find((item) => item.uid === 'seed-potion');
        assert(potion?.count === 4, 'potion decremented after use');
    }

    const removed = await bag.useItem('seed-sword');
    assert(removed.ok, 'use last sword succeeds');
    if (removed.ok) {
        assert(
            removed.items.every((item) => item.uid !== 'seed-sword'),
            'sword row removed',
        );
    }

    assert(bag.getItemData().length === bag.getItems().length, 'vm size matches');
    scope.dispose();
    console.log('bag-pack-service.spec.ts passed');
}

void main();
