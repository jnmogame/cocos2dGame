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

/**
 * Holds the latest open() params for the singleton Dialog instance.
 * Cleared before close so onClose can tell confirm apart from cancel.
 */
let activeSession: DialogParams | undefined;

function applyParams(view: DialogView, params: DialogParams): void {
    activeSession = params;
    view.m_text.text = params.message;
    view.m_title.m_title.text = params.title;
}

function finish(
    context: AppContext,
    result: DialogResult,
): void {
    const session = activeSession;
    activeSession = undefined;
    context.ui.close(DIALOG_UI, result);
    if (result === 'confirm') {
        session?.onConfirm?.();
    } else {
        session?.onCancel?.();
    }
}

function onCreate(
    context: AppContext,
    view: DialogView,
    viewScope: FairyViewScope,
): void {
    // Current Fairy Dialog only exports m_close; treat it as Confirm/OK.
    // When Designer adds m_confirm / m_cancel, bind them to finish(..., 'confirm'|'cancel').
    viewScope.onClick(view.m_Confirm, () => {
        finish(context, 'confirm');
    });
    viewScope.onClick(view.m_Cancel, () => {
        finish(context, 'cancel');
    });
}

function onOpen(view: DialogView, params: DialogParams): void {
    applyParams(view, params);
}

function onRefresh(view: DialogView, params: DialogParams): void {
    applyParams(view, params);
}

function onClose(): void {
    // Scope dispose / closeRoute without an explicit result cancels the session.
    const session = activeSession;
    if (!session) {
        return;
    }
    activeSession = undefined;
    session.onCancel?.();
}

function createDialogHooks(context: AppContext) {
    return {
        onCreate: (
            view: DialogView,
            viewScope: FairyViewScope,
        ) => onCreate(context, view, viewScope),
        onOpen,
        onRefresh,
        onClose,
    };
}

export const DIALOG_FEATURE = defineFeatureInstaller<AppContext>({
    id: "feature/dialog",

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
