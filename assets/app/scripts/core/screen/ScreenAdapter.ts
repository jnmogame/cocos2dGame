import {
    ResolutionPolicy,
    screen,
    sys,
    view,
} from 'cc';
import { DisposableAction, IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import {
    calculateSafeArea,
    chooseScreenFitPolicy,
} from './ScreenLayout';
import type {
    ScreenAdaptationSettings,
    ScreenSnapshot,
} from './ScreenLayout';

export * from './ScreenLayout';

export type ScreenChangedListener = (snapshot: ScreenSnapshot) => void;

export interface IScreenAdapter extends IDisposable {
    readonly current: ScreenSnapshot;
    refresh(): ScreenSnapshot;
    onChanged(
        listener: ScreenChangedListener,
        scope?: LifetimeScope,
        emitCurrent?: boolean,
    ): IDisposable;
}

/**
 * The only owner of Cocos design-resolution policy in the application.
 */
export class ScreenAdapter implements IScreenAdapter {
    private readonly listeners = new Set<ScreenChangedListener>();
    private readonly settings: Readonly<ScreenAdaptationSettings>;
    private _current: ScreenSnapshot;
    private _disposed = false;

    public constructor(settings: ScreenAdaptationSettings) {
        if (!Number.isFinite(settings.designWidth)
            || !Number.isFinite(settings.designHeight)
            || settings.designWidth <= 0
            || settings.designHeight <= 0) {
            throw new Error(
                'Screen design width and height must be finite positive numbers.',
            );
        }
        this.settings = Object.freeze({ ...settings });
        this._current = this.applyResolution();
        view.on('canvas-resize', this.handleCanvasResize, this);
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public get current(): ScreenSnapshot {
        return this._current;
    }

    public refresh(): ScreenSnapshot {
        this.assertActive();
        const next = this.applyResolution();
        if (snapshotsEqual(this._current, next)) {
            return this._current;
        }

        this._current = next;
        for (const listener of Array.from(this.listeners)) {
            try {
                listener(next);
            } catch (error: unknown) {
                console.error('[ScreenAdapter] resize listener failed.', error);
            }
        }
        return next;
    }

    public onChanged(
        listener: ScreenChangedListener,
        scope?: LifetimeScope,
        emitCurrent = true,
    ): IDisposable {
        this.assertActive();
        this.listeners.add(listener);
        const subscription = new DisposableAction(() => {
            this.listeners.delete(listener);
        });
        if (scope) {
            scope.own(subscription);
        }
        if (emitCurrent) {
            try {
                listener(this._current);
            } catch (error: unknown) {
                subscription.dispose();
                throw error;
            }
        }
        return subscription;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        view.off('canvas-resize', this.handleCanvasResize, this);
        this.listeners.clear();
    }

    private readonly handleCanvasResize = (): void => {
        if (!this._disposed) {
            this.refresh();
        }
    };

    private applyResolution(): ScreenSnapshot {
        const frame = screen.windowSize;
        const frameWidth = positiveOr(
            frame.width,
            this.settings.designWidth,
        );
        const frameHeight = positiveOr(
            frame.height,
            this.settings.designHeight,
        );
        const policy = chooseScreenFitPolicy(
            this.settings.designWidth,
            this.settings.designHeight,
            frameWidth,
            frameHeight,
        );
        view.setDesignResolutionSize(
            this.settings.designWidth,
            this.settings.designHeight,
            policy === 'fixed-height'
                ? ResolutionPolicy.FIXED_HEIGHT
                : ResolutionPolicy.FIXED_WIDTH,
        );

        const visible = view.getVisibleSize();
        const visibleWidth = positiveOr(
            visible.width,
            this.settings.designWidth,
        );
        const visibleHeight = positiveOr(
            visible.height,
            this.settings.designHeight,
        );
        const systemSafeArea = sys.getSafeAreaRect(
            this.settings.symmetricSafeArea ?? false,
        );
        const safe = calculateSafeArea(
            visibleWidth,
            visibleHeight,
            {
                x: systemSafeArea.x,
                y: systemSafeArea.y,
                width: systemSafeArea.width || visibleWidth,
                height: systemSafeArea.height || visibleHeight,
            },
        );

        return Object.freeze({
            designWidth: this.settings.designWidth,
            designHeight: this.settings.designHeight,
            frameWidth,
            frameHeight,
            visibleWidth,
            visibleHeight,
            policy,
            orientation: frameWidth >= frameHeight ? 'landscape' : 'portrait',
            ...safe,
        });
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('ScreenAdapter is disposed.');
        }
    }
}

function positiveOr(value: number, fallback: number): number {
    return Number.isFinite(value) && value > 0 ? value : fallback;
}

function snapshotsEqual(left: ScreenSnapshot, right: ScreenSnapshot): boolean {
    return left.policy === right.policy
        && left.orientation === right.orientation
        && nearlyEqual(left.frameWidth, right.frameWidth)
        && nearlyEqual(left.frameHeight, right.frameHeight)
        && nearlyEqual(left.visibleWidth, right.visibleWidth)
        && nearlyEqual(left.visibleHeight, right.visibleHeight)
        && nearlyEqual(left.safeArea.x, right.safeArea.x)
        && nearlyEqual(left.safeArea.y, right.safeArea.y)
        && nearlyEqual(left.safeArea.width, right.safeArea.width)
        && nearlyEqual(left.safeArea.height, right.safeArea.height);
}

function nearlyEqual(left: number, right: number): boolean {
    return Math.abs(left - right) < 0.01;
}
