import { UILayer } from '../../core/public';
import type GeneratedDialogView from '../../generated/fairy/code/Common/UI_Dialog';
import { FAIRY } from '../../generated/fairy/FairyCatalog.generated';
import { defineFairyUIContract } from '../../presentation/fairy';

export type DialogView = GeneratedDialogView;

/**
 * Open-time configuration for the shared Common/Dialog popup.
 * Prefer awaiting `handle.result` for sequencing; use callbacks for fire-and-forget.
 */
export interface DialogParams {
    readonly message: string;
    readonly title: string;
    readonly onConfirm?: () => void;
    readonly onCancel?: () => void;
}

export type DialogResult = 'confirm' | 'cancel';

export const DIALOG_UI = defineFairyUIContract<
    DialogParams,
    DialogResult,
    DialogView
>({
    screen: FAIRY["Common"]["Dialog"],
    layer: UILayer.Popup,
    mode: 'singleton',
    cache: 'instance',
    modal: true,
    layout: 'center',
});
