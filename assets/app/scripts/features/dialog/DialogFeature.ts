import type { AppContext } from '../../bootstrap/AppContext';
import { defineFeatureInstaller } from '../../core/public';
import {
    createFairyRoute,
    type FairyViewScope,
} from '../../presentation/fairy';
import {
    DIALOG_UI,
    type DialogParams,
    type DialogResult,
    type DialogView,
} from './DialogUI';

function createDialogHooks(context: AppContext) {
    // Session state is scoped to the feature install closure, not the module.
    // Each install() call (and each hot-restart) gets an independent instance.
    let activeSession: DialogParams | undefined;

    function applyParams(view: DialogView, params: DialogParams): void {
        activeSession = params;
        view.m_text.text = params.message;
        view.m_title.m_title.text = params.title;
    }

    // Clears activeSession before calling close() so onClose() can distinguish
    // an explicit result (session already undefined) from a forced teardown.
    function finish(result: DialogResult): void {
        const session = activeSession;
        activeSession = undefined;
        context.ui.close(DIALOG_UI, result);
        if (result === 'confirm') {
            session?.onConfirm?.();
        } else {
            session?.onCancel?.();
        }
    }

    return {
        onCreate: (view: DialogView, viewScope: FairyViewScope) => {
            viewScope.onClick(view.m_Confirm, () => finish('confirm'));
            viewScope.onClick(view.m_Cancel, () => finish('cancel'));
        },
        onOpen: (view: DialogView, params: DialogParams) => {
            applyParams(view, params);
        },
        onRefresh: (view: DialogView, params: DialogParams) => {
            applyParams(view, params);
        },
        // Triggered when UIService tears down the route without an explicit
        // result (scope dispose, closeRoute, etc.).  Cancels the open session.
        onClose: () => {
            const session = activeSession;
            if (!session) {
                return;
            }
            activeSession = undefined;
            session.onCancel?.();
        },
    };
}

export const DIALOG_FEATURE = defineFeatureInstaller<AppContext>({
    id: 'feature/dialog',

    install(context, scope): void {
        context.ui.register(
            createFairyRoute(context.fairy, {
                ...DIALOG_UI,
                hooks: createDialogHooks(context),
            }),
            scope,
        );
    },
});