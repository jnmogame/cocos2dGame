import type { IDisposable } from '../../core/lifecycle/Disposable';
import { DisposableAction } from '../../core/lifecycle/Disposable';
import type { BagPackService } from './BagPackService';

let activeBagPack: BagPackService | undefined;

export function bindBagPackService(service: BagPackService): IDisposable {
    if (activeBagPack && activeBagPack !== service) {
        throw new Error('BagPackService is already bound.');
    }
    activeBagPack = service;
    return new DisposableAction(() => {
        if (activeBagPack === service) {
            activeBagPack = undefined;
        }
    });
}

/**
 * Access the installed bag service from other Features after bootstrap.
 */
export function getBagPackService(): BagPackService {
    if (!activeBagPack) {
        throw new Error(
            'Bag pack is not ready. Ensure feature/bag-pack is installed.',
        );
    }
    return activeBagPack;
}
