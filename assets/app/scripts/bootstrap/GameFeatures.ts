import { GENERATED_GAME_FEATURES } from
    '../generated/FeatureCatalog.generated';
import { SCENE } from '../generated/fairy/SceneCatalog.generated';

/**
 * Generated business installers are composed here. Add Features through
 * `npm run feature:new`; GameBootstrap remains unchanged as the game grows.
 */
export const GAME_FEATURES = GENERATED_GAME_FEATURES;

export const GAME_ENTRY_SCENE = SCENE.MainMenu;
