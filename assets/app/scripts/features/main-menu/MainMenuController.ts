import { SCENE } from '../../generated/fairy/SceneCatalog.generated';
import {
    _decorator,
} from 'cc';
import type { AppContext } from '../../bootstrap/AppContext';
import { AppSceneController } from '../../bootstrap/AppSceneController';
import type { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import { sceneRouteId } from '../../core/scene/SceneFlowService';
import {
    FairySceneNode,
    FairyViewScope,
} from '../../presentation/fairy';
import {
    MAIN_MENU_SCREEN,
    type MainMenuView,
} from './MainMenuUI';

const {
    ccclass,
    property,
} = _decorator;

@ccclass('MainMenuController')
export class MainMenuController extends AppSceneController {
    @property({
        type: FairySceneNode,
        displayName: 'MainMenu Fairy Node',
        tooltip: 'Scene-authored FairySceneNode that selects MainMenu/MainMenu.',
    })
    public fairyNode: FairySceneNode | null = null;

    @property({
        displayName: 'Start Target Scene',
        tooltip: 'Scene route id to enter when Start is clicked.',
    })
    public startTargetScene = SCENE.Game.id;

    public override initialize(
        context: AppContext,
        sceneScope: LifetimeScope,
    ): void {
        const fairyNode = this.resolveFairyNode();
        sceneScope.own(fairyNode.onReady(
            MAIN_MENU_SCREEN,
            (view, viewScope) => {
                this.bindMainMenu(
                    context,
                    view,
                    new FairyViewScope(viewScope),
                );
            },
        ));
    }

    private bindMainMenu(
        context: AppContext,
        view: MainMenuView,
        viewScope: FairyViewScope,
    ): void {
        viewScope.onClick(view.m_startBtn, () => {
            const target = sceneRouteId(this.startTargetScene);
            void context.sceneFlow.go(target)
                .catch((error: unknown) => {
                    context.logger.error(
                        `Failed to start scene "${target}".`,
                        error,
                        { service: 'main-menu' },
                    );
                });
        });
    }

    private resolveFairyNode(): FairySceneNode {
        if (this.fairyNode) {
            return this.fairyNode;
        }
        const fairyNode = this.getComponent(FairySceneNode)
            ?? this.getComponentInChildren(FairySceneNode);
        if (!fairyNode) {
            throw new Error(
                'MainMenuController requires a FairySceneNode reference.',
            );
        }
        this.fairyNode = fairyNode;
        return fairyNode;
    }
}
