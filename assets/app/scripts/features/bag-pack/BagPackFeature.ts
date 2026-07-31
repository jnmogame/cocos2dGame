import type { AppContext } from '../../bootstrap/AppContext';
import { defineFeatureInstaller } from '../../core/public';
import * as fgui from 'fairygui-cc';
import type UI_BagItem from '../../generated/fairy/code/Common/UI_BagItem';
import {
    createFairyRoute,
    type FairyViewScope,
} from '../../presentation/fairy';
import { bindBagItem } from './BagItemBinder';
import { bindBagPackService } from './BagPackApi';
import {
    BAG_PACK_SAVE,
    BagPackService,
    toBagItemData,
    type BagItemData,
} from './BagPackService';
import {
    BAG_PACK_UI,
    type BagPackParams,
    type BagPackView,
} from './BagPackUI';
import UI_Frame from '../../generated/fairy/code/Common/UI_Frame';

function createBagPackHooks(context: AppContext, bag: BagPackService) {
    let items: readonly BagItemData[] = [];

    function refreshList(view: BagPackView): void {
        items = bag.getItemData();
        view.m_list.numItems = items.length;
    }

    function onCreate(
        view: BagPackView,
        viewScope: FairyViewScope,
    ): void {
        view.m_list.itemRenderer = (index: number, obj: fgui.GObject) => {
            const data = items[index];
            if (!data) {
                return;
            }
            bindBagItem(obj as UI_BagItem, data);
        };
        var frame = view.m_bg as UI_Frame;
        viewScope.onClick(frame.m_close, () => {
            context.ui.close(BAG_PACK_UI);
        });
        const onItemClick = (obj: fgui.GObject): void => {
            const childIndex = view.m_list.getChildIndex(obj);
            const index = view.m_list.childIndexToItemIndex(childIndex);
            const data = items[index];
            if (!data) {
                return;
            }
            void bag.useItem(data.uid).then((result) => {
                if (!result.ok) {
                    return;
                }
                items = result.items.map(toBagItemData);
                view.m_list.numItems = items.length;
            });
        };
        view.m_list.on(fgui.Event.CLICK_ITEM, onItemClick);

        viewScope.defer(() => {
            view.m_list.off(fgui.Event.CLICK_ITEM, onItemClick);
            view.m_list.itemRenderer = null!;
            items = [];
        });
    }

    function onOpen(
        view: BagPackView,
        _params: BagPackParams,
    ): void {
        refreshList(view);
    }

    return {
        onCreate,
        onOpen,
    };
}

export const BAG_PACK_FEATURE = defineFeatureInstaller<AppContext>({
    id: 'feature/bag-pack',

    install(context, scope): void {
        context.save.register(BAG_PACK_SAVE, scope);
        const bag = new BagPackService(context.save);
        scope.own(bindBagPackService(bag));

        context.ui.register(
            createFairyRoute(context.fairy, {
                ...BAG_PACK_UI,
                hooks: createBagPackHooks(context, bag),
            }),
            scope,
        );
    },
});
