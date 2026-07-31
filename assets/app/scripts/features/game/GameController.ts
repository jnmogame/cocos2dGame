import {
    _decorator,
} from 'cc';
import type { AppContext } from '../../bootstrap/AppContext';
import { AppSceneController } from '../../bootstrap/AppSceneController';
import type { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import {
    FairySceneNode,
    FairyViewScope,
} from '../../presentation/fairy';
import { showTips } from '../common-tips';
import { DIALOG_UI } from '../dialog';
import { BAG_PACK_UI } from '../bag-pack';
import {
    GAME_SCREEN,
    type GameView,
} from './GameUI';
const {
    ccclass,
    property,
} = _decorator;

@ccclass('GameController')
export class GameController extends AppSceneController {
    @property({
        type: FairySceneNode,
        displayName: 'Game Fairy Node',
        tooltip: 'Scene-authored FairySceneNode for Game.',
    })
    public fairyNode: FairySceneNode | null = null;

    public override initialize(
        context: AppContext,
        sceneScope: LifetimeScope,
    ): void {
        const fairyNode = this.resolveFairyNode();
        sceneScope.own(fairyNode.onReady(
            GAME_SCREEN,
            (view, viewScope) => {
                this.bindGame(
                    context,
                    sceneScope,
                    view,
                    new FairyViewScope(viewScope),
                );
            },
        ));
    }

    private bindGame(
        context: AppContext,
        sceneScope: LifetimeScope,
        view: GameView,
        viewScope: FairyViewScope,
    ): void {
        const dialogUI = context.ui.scoped(sceneScope).bind(DIALOG_UI);
        const bagPackUI = context.ui.scoped(sceneScope).bind(BAG_PACK_UI);
        viewScope.onClick(view.m_juese, () => {
            void showTips('角色功能即将开放。');
        });

        viewScope.onClick(view.m_zhongmen, () => {
            void bagPackUI.open({});
        });
        viewScope.onClick(view.m_tiaozhan, () => {
            void dialogUI.open({
                message: '挑战功能即将开放。',
                title: '挑战',
                onConfirm: () => {
                    context.logger.info('挑战功能即将开放。');
                },
                onCancel: () => {
                    context.logger.info('挑战功能即将开放。');
                },
            });
        });
        viewScope.onClick(view.m_shangdian, () => {
            void dialogUI.open({
                message: '商店功能即将开放。',
                title: '商店',
                onConfirm: () => {
                    context.logger.info('商店功能即将开放。');
                },
                onCancel: () => {
                    context.logger.info('商店功能即将开放。');
                },
            });
        });
        viewScope.onClick(view.m_mijing, () => {
            void dialogUI.open({
                message: '秘境功能即将开放。',
                title: '秘境',
                onConfirm: () => {
                    context.logger.info('秘境功能即将开放。');
                },
                onCancel: () => {
                    context.logger.info('秘境功能即将开放。');
                },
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
                'GameController requires a FairySceneNode reference.',
            );
        }
        this.fairyNode = fairyNode;
        return fairyNode;
    }
}
