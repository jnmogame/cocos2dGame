import { UILayer } from '../../core/public';
import type GeneratedCommonTipsView from '../../generated/fairy/code/Common/UI_Tips';
import { FAIRY } from '../../generated/fairy/FairyCatalog.generated';
import { defineFairyUIContract } from '../../presentation/fairy';

export type CommonTipsView = GeneratedCommonTipsView;

/**
 * Public toast payload. Prefer `showTips(message)` for the common case.
 */
export interface CommonTipsParams {
    readonly message: string;
    /** Auto-close delay in milliseconds. Defaults to 1800. Use 0 to keep open. */
    readonly durationMs?: number;
}

/**
 * Internal open payload. `TipsService` assigns `tipsId` so concurrent opens can
 * correlate each Fairy view with its UIHandle.
 */
export interface CommonTipsOpenParams extends CommonTipsParams {
    readonly tipsId: number;
}

export type CommonTipsResult = void;

/**
 * Concurrent toast route. Must stay non-modal and uncached: Tips has no close
 * button, and instance caching is singleton-only in UIService.
 */
export const COMMON_TIPS_UI = defineFairyUIContract<
    CommonTipsOpenParams,
    CommonTipsResult,
    CommonTipsView
>({
    screen: FAIRY['Common']['Tips'],
    layer: UILayer.Toast,
    mode: 'multiple',
    cache: 'none',
    modal: false,
    // Designed so TipsService can stack concurrent instances without center settle
    // overwriting the offset.
    layout: 'designed',
});
