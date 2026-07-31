import { GRoot } from 'fairygui-cc';
import type { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import type {
    IUIService,
    UIHandle,
} from '../../core/ui/UIContracts';
import {
    COMMON_TIPS_UI,
    type CommonTipsOpenParams,
    type CommonTipsParams,
    type CommonTipsView,
} from './CommonTipsUI';

const DEFAULT_DURATION_MS = 1800;
const STACK_GAP_PX = 8;

/**
 * App-wide toast presenter. Opens one Tips instance per call so rapid bursts
 * (for example 10 consecutive shows) stack instead of replacing each other.
 */
export class TipsService {
    private nextId = 0;
    private readonly pendingViews = new Map<number, CommonTipsView>();
    private readonly handles = new Map<CommonTipsView, UIHandle>();
    private readonly openViews: CommonTipsView[] = [];

    public constructor(
        private readonly ui: IUIService,
        private readonly ownerScope: LifetimeScope,
    ) {}

    /**
     * Show a toast. Safe to fire many times without awaiting; each call owns
     * its own UI instance and auto-close timer.
     */
    public async show(
        messageOrParams: string | CommonTipsParams,
    ): Promise<UIHandle> {
        if (this.ownerScope.disposed) {
            throw new Error('TipsService owner scope is disposed.');
        }
        const params = normalizeTipsParams(messageOrParams);
        const tipsId = ++this.nextId;
        const openParams: CommonTipsOpenParams = {
            ...params,
            tipsId,
        };
        const handle = await this.ui.open(
            COMMON_TIPS_UI,
            openParams,
            this.ownerScope,
        );
        const view = this.pendingViews.get(tipsId);
        this.pendingViews.delete(tipsId);
        if (!view) {
            handle.close();
            throw new Error(
                `Tips view for id ${tipsId} was not bound during open.`,
            );
        }

        this.handles.set(view, handle);
        this.openViews.push(view);
        this.relayoutStack();

        const durationMs = params.durationMs ?? DEFAULT_DURATION_MS;
        if (durationMs > 0) {
            const timer = setTimeout(() => {
                handle.close();
            }, durationMs);
            const clearTimer = (): void => {
                clearTimeout(timer);
            };
            void handle.result.then(clearTimer, clearTimer);
        }

        const forgetView = (): void => {
            this.onViewClosed(view);
        };
        void handle.result.then(forgetView, forgetView);

        return handle;
    }

    /** Called from Fairy onCreate/onOpen to wire click-to-dismiss. */
    public bindView(tipsId: number, view: CommonTipsView): void {
        this.pendingViews.set(tipsId, view);
    }

    public closeView(view: CommonTipsView): void {
        this.handles.get(view)?.close();
    }

    public onViewClosed(view: CommonTipsView): void {
        this.handles.delete(view);
        const index = this.openViews.indexOf(view);
        if (index >= 0) {
            this.openViews.splice(index, 1);
            this.relayoutStack();
        }
        this.pendingViews.forEach((pending, tipsId) => {
            if (pending === view) {
                this.pendingViews.delete(tipsId);
            }
        });
    }

    private relayoutStack(): void {
        const root = GRoot.inst;
        if (!root) {
            return;
        }
        for (let index = 0; index < this.openViews.length; index += 1) {
            const view = this.openViews[index];
            const x = (root.width - view.width) * 0.5;
            const y = (root.height - view.height) * 0.5
                - index * (view.height + STACK_GAP_PX);
            view.setPosition(x, y);
        }
    }
}

export function normalizeTipsParams(
    messageOrParams: string | CommonTipsParams,
): CommonTipsParams {
    if (typeof messageOrParams === 'string') {
        return { message: messageOrParams };
    }
    return messageOrParams;
}
