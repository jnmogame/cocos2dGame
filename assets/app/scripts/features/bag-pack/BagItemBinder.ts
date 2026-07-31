import type UI_BagItem from '../../generated/fairy/code/Common/UI_BagItem';
import type { BagItemData } from './BagPackService';

/**
 * Bind view-model onto a FairyGUI bag cell.
 * Click handling stays on GList (CLICK_ITEM).
 */
export function bindBagItem(view: UI_BagItem, data: BagItemData): void {
    view.m_qua.selectedIndex = data.quality;
    view.m_icon.url = data.iconUrl;
}
