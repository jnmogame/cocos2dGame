import { UILayer } from '../../core/public';
import type GeneratedBagPackView from '../../generated/fairy/code/BagPack/UI_BagPack';
import { FAIRY } from '../../generated/fairy/FairyCatalog.generated';
import { defineFairyUIContract } from '../../presentation/fairy';

export type BagPackView = GeneratedBagPackView;

export interface BagPackParams {
}

export type BagPackResult = void;

export const BAG_PACK_UI = defineFairyUIContract<
    BagPackParams,
    BagPackResult,
    BagPackView
>({
    screen: FAIRY["BagPack"]["BagPack"],
    layer: UILayer.Popup,
    mode: 'singleton',
    cache: 'instance',
    modal: true,
    layout: 'center',
});
