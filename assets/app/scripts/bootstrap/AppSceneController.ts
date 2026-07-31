import { Component } from 'cc';
import type { LifetimeScope } from '../core/lifecycle/LifetimeScope';
import type { AppContext } from './AppContext';

/**
 * Base class for Scene-authored Cocos controllers that need AppContext.
 *
 * GameBootstrap initializes these after SceneFlow has loaded a generated
 * Creator Scene, so FairySceneNode screens do not need empty FeatureInstallers.
 */
export abstract class AppSceneController extends Component {
    public abstract initialize(
        context: AppContext,
        sceneScope: LifetimeScope,
    ): void | Promise<void>;
}
