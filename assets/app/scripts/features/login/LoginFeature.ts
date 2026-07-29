import { GComponent } from 'fairygui-cc';
import { defineFeatureInstaller } from '../../core/feature/FeatureInstaller';
import { Logger } from '../../core/logging/Logger';
import { SceneFlowService } from '../../core/scene/SceneFlowService';
import { IUIService, UILayer } from '../../core/ui/UIContracts';
import {
    createFairyRoute,
    IFairyGUIService,
} from '../../presentation/fairy';
import {
    FAIRY_LOGIN,
    LOGIN_MAIN_SCREEN,
} from './LoginFairyDefinitions';
import { LoginMainBinding } from './LoginMainBinding';
import { LoginPresenter } from './LoginPresenter';
import type { StartGameUseCase } from './LoginPresenter';

export const LOGIN_FLOW_ID = 'login';
export const LOGIN_UI_ROUTE_ID = 'ui/login';

export interface LoginFeatureServices {
    readonly fairy: IFairyGUIService;
    readonly ui: IUIService;
    readonly sceneFlow: Pick<SceneFlowService, 'register'>;
    readonly logger: Logger;
}

export interface LoginFeatureOptions {
    readonly startGame: StartGameUseCase;
}

export interface LoginFeatureContext
    extends LoginFeatureServices, LoginFeatureOptions {}

/**
 * Login's composition boundary. Bootstrap supplies infrastructure and the
 * post-login use case; all FairyGUI details remain inside this feature.
 */
export const LOGIN_FEATURE_INSTALLER =
    defineFeatureInstaller<LoginFeatureContext>({
        id: 'feature/login',
        install: (context) => installLoginFeature(context),
    });

function installLoginFeature(context: LoginFeatureContext): void {
    context.ui.register(createFairyRoute<void, void, GComponent>(
        context.fairy,
        {
            id: LOGIN_UI_ROUTE_ID,
            layer: UILayer.Window,
            mode: 'singleton',
            cache: 'none',
            modal: true,
            package: FAIRY_LOGIN,
            component: LOGIN_MAIN_SCREEN.componentName,
            // Keep the background edge-to-edge. Interactive children use
            // FairyGUI relations; pages without a full-screen background can
            // select the framework's "safe-area" layout instead.
            layout: 'full-screen',
            createHooks: (scope) => {
                const presenter = scope.own(new LoginPresenter(
                    context.startGame,
                    context.logger.child({ feature: 'login' }),
                ));
                return {
                    onCreate: (component) => presenter.attach(
                        new LoginMainBinding(component),
                    ),
                };
            },
        },
    ));

    context.sceneFlow.register({
        id: LOGIN_FLOW_ID,
        install: async (scope) => {
            await context.ui.open<void, void>(
                LOGIN_UI_ROUTE_ID,
                undefined,
                scope,
            );
        },
    });
}
