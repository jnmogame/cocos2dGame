import type { SaveSlot, SaveService } from '../../core/save/SaveService';

/** One inventory stack / instance. */
export interface BagItem {
    readonly uid: string;
    readonly itemId: string;
    readonly count: number;
    /** Quality page index 0~5. */
    readonly quality: number;
}

/** List-cell view-model. */
export interface BagItemData {
    readonly uid: string;
    readonly itemId: string;
    readonly count: number;
    readonly quality: number;
    readonly iconUrl: string;
}

export interface AddBagItemInput {
    readonly itemId: string;
    readonly count?: number;
    readonly quality?: number;
    readonly uid?: string;
    /** When true (default), merge into same itemId+quality stack. */
    readonly stack?: boolean;
}

export type BagPackMutationFailure =
    | 'not_found'
    | 'not_usable'
    | 'invalid_count';

export type BagPackMutationResult =
    | { readonly ok: true; readonly items: readonly BagItem[] }
    | { readonly ok: false; readonly reason: BagPackMutationFailure };

interface BagPackSaveData {
    readonly items: readonly BagItem[];
}

const QUALITY_MIN = 0;
const QUALITY_MAX = 5;

const DEFAULT_ITEMS: readonly BagItem[] = [
    { uid: 'seed-sword', itemId: 'sword', count: 1, quality: 5 },
    { uid: 'seed-potion', itemId: 'potion', count: 3, quality: 2 },
    { uid: 'seed-ore', itemId: 'ore', count: 10, quality: 1 },
];

function clampQuality(quality: number): number {
    if (!Number.isFinite(quality)) {
        return QUALITY_MIN;
    }
    return Math.min(QUALITY_MAX, Math.max(QUALITY_MIN, Math.trunc(quality)));
}

function createUid(itemId: string): string {
    return `${itemId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function decodeBagItem(value: unknown, index: number): BagItem {
    const row = value as Partial<BagItem>;
    if (typeof row?.uid !== 'string' || row.uid.length === 0) {
        throw new Error(`Bag item[${index}] uid is invalid.`);
    }
    if (typeof row.itemId !== 'string' || row.itemId.length === 0) {
        throw new Error(`Bag item[${index}] itemId is invalid.`);
    }
    if (!Number.isInteger(row.count) || (row.count as number) < 1) {
        throw new Error(`Bag item[${index}] count is invalid.`);
    }
    if (typeof row.quality !== 'number') {
        throw new Error(`Bag item[${index}] quality is invalid.`);
    }
    return {
        uid: row.uid,
        itemId: row.itemId,
        count: row.count as number,
        quality: clampQuality(row.quality),
    };
}

export const BAG_PACK_SAVE: SaveSlot<BagPackSaveData> = {
    id: 'bag-pack.inventory',
    version: 1,
    createDefault: () => ({ items: DEFAULT_ITEMS }),
    validate: (value) => {
        const record = value as Partial<BagPackSaveData>;
        if (!Array.isArray(record?.items)) {
            throw new Error('Bag pack save items must be an array.');
        }
        return { items: record.items.map(decodeBagItem) };
    },
};

export function toBagItemData(item: BagItem): BagItemData {
    return {
        uid: item.uid,
        itemId: item.itemId,
        count: item.count,
        quality: item.quality,
        iconUrl: '',
    };
}

/**
 * Client bag facade: cache via SaveService today; later swap body to network.
 */
export class BagPackService {
    public constructor(private readonly saveService: SaveService) {}

    public getItems(): readonly BagItem[] {
        return this.saveService.load(BAG_PACK_SAVE).items;
    }

    public getItemData(): readonly BagItemData[] {
        return this.getItems().map(toBagItemData);
    }

    public async useItem(uid: string): Promise<BagPackMutationResult> {
        const items = this.getItems();
        const index = items.findIndex((item) => item.uid === uid);
        if (index < 0) {
            return { ok: false, reason: 'not_found' };
        }
        const current = items[index]!;
        if (current.count < 1) {
            return { ok: false, reason: 'not_usable' };
        }
        const next = items.slice();
        if (current.count === 1) {
            next.splice(index, 1);
        } else {
            next[index] = { ...current, count: current.count - 1 };
        }
        await this.persist(next);
        return { ok: true, items: next };
    }

    public async addItem(input: AddBagItemInput): Promise<BagPackMutationResult> {
        const count = input.count ?? 1;
        if (!Number.isInteger(count) || count < 1) {
            return { ok: false, reason: 'invalid_count' };
        }
        const quality = clampQuality(input.quality ?? 0);
        const draft: BagItem = {
            uid: input.uid ?? createUid(input.itemId),
            itemId: input.itemId,
            count,
            quality,
        };
        const items = this.getItems();
        if (input.stack !== false) {
            const index = items.findIndex(
                (item) => item.itemId === draft.itemId && item.quality === draft.quality,
            );
            if (index >= 0) {
                const existing = items[index]!;
                const next = items.slice();
                next[index] = {
                    ...existing,
                    count: existing.count + count,
                };
                await this.persist(next);
                return { ok: true, items: next };
            }
        }
        const next = [...items, draft];
        await this.persist(next);
        return { ok: true, items: next };
    }

    private async persist(items: readonly BagItem[]): Promise<void> {
        await this.saveService.save(BAG_PACK_SAVE, { items });
    }
}
