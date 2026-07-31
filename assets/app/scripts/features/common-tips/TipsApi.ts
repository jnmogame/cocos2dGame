import type { IDisposable } from '../../core/lifecycle/Disposable';
import { DisposableAction } from '../../core/lifecycle/Disposable';
import type { UIHandle } from '../../core/ui/UIContracts';
import type { CommonTipsParams } from './CommonTipsUI';
import type { TipsService } from './TipsService';

let activeTips: TipsService | undefined;

export function bindTipsService(service: TipsService): IDisposable {
    if (activeTips && activeTips !== service) {
        throw new Error('TipsService is already bound.');
    }
    activeTips = service;
    return new DisposableAction(() => {
        if (activeTips === service) {
            activeTips = undefined;
        }
    });
}

/**
 * Global toast entry. Call from any Feature/Scene after bootstrap installed
 * common-tips. Concurrent calls each create their own stacked tip.
 *
 * @example
 * void showTips('保存成功');
 * await Promise.all([showTips('A'), showTips('B'), showTips('C')]);
 */
export function showTips(
    messageOrParams: string | CommonTipsParams,
): Promise<UIHandle> {
    if (!activeTips) {
        throw new Error(
            'Tips are not ready. Ensure feature/common-tips is installed.',
        );
    }
    return activeTips.show(messageOrParams);
}
