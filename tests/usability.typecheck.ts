import { Node } from 'cc';
import type { LifetimeScope } from
    '../assets/app/scripts/core/lifecycle/LifetimeScope';
import {
    defineUIContract,
} from '../assets/app/scripts/core/ui/ScopedUI';
import {
    UILayer,
    type IUIService,
    type UIRoute,
} from '../assets/app/scripts/core/ui/UIContracts';

interface InventoryParams {
    readonly category: string;
}

interface SelectedItem {
    readonly id: string;
}

const INVENTORY_ROUTE: UIRoute<InventoryParams, SelectedItem> = {
    id: 'ui/inventory',
    layer: UILayer.Window,
    mode: 'singleton',
    cache: 'none',
    create: () => ({
        node: new Node('Inventory'),
    }),
};

export const INVENTORY_UI =
    defineUIContract<InventoryParams, SelectedItem>(INVENTORY_ROUTE);

/**
 * Compile-only acceptance test for the intended business-facing API.
 */
export async function useInventoryUI(
    uiService: IUIService,
    sceneScope: LifetimeScope,
): Promise<SelectedItem | undefined> {
    uiService.register(INVENTORY_ROUTE, sceneScope);
    const inventoryUI = uiService.scoped(sceneScope).bind(INVENTORY_UI);
    const handle = await inventoryUI.open({
        category: 'equipment',
    });
    inventoryUI.close({ id: 'sword' });
    return handle.result;
}
