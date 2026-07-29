import type { FeatureInstaller } from '../core/feature/FeatureInstaller';
import type { AppContext } from './AppContext';

/**
 * The only application-level feature list. Add one installer per business
 * feature; GameBootstrap remains unchanged as the game grows.
 */
export const GAME_FEATURES: readonly FeatureInstaller<AppContext>[] = [];
