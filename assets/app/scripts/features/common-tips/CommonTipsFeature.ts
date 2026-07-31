import type { AppContext } from '../../bootstrap/AppContext';
import { defineFeatureInstaller } from '../../core/public';
import {
    createFairyRoute,
    type FairyViewScope,
} from '../../presentation/fairy';
import { bindTipsService } from './TipsApi';
import {
    COMMON_TIPS_UI,
    type CommonTipsOpenParams,
    type CommonTipsView,
} from './CommonTipsUI';
import { TipsService } from './TipsService';

function createTipsHooks(tips: TipsService) {
    return {
        onCreate(
            view: CommonTipsView,
            viewScope: FairyViewScope,
        ): void {
            viewScope.onClick(view, () => {
                tips.closeView(view);
            });
        },
        onOpen(
            view: CommonTipsView,
            params: CommonTipsOpenParams,
        ): void {
            tips.bindView(params.tipsId, view);
            view.m_message.text = params.message;
        },
        onClose(view: CommonTipsView): void {
            tips.onViewClosed(view);
        },
    };
}

export const COMMON_TIPS_FEATURE = defineFeatureInstaller<AppContext>({
    id: 'feature/common-tips',

    install(context, scope): void {
        const tips = new TipsService(context.ui, scope);
        scope.own(bindTipsService(tips));
        context.ui.register(
            createFairyRoute(context.fairy, {
                ...COMMON_TIPS_UI,
                hooks: createTipsHooks(tips),
            }),
            scope,
        );
    },
});
