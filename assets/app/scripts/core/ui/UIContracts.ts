import { Node } from 'cc';
import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';

export enum UILayer {
    Scene = 'scene',
    HUD = 'hud',
    Window = 'window',
    Popup = 'popup',
    Guide = 'guide',
    Toast = 'toast',
    Loading = 'loading',
    System = 'system',
}

export type UICachePolicy = 'none' | 'instance';
export type UIInstanceMode = 'singleton' | 'multiple';

export interface UIViewHost {
    readonly layer: UILayer;
    readonly node: Node;
    readonly modal: boolean;
}

export interface UIView<TParams = void> {
    readonly node: Node;
    /**
     * True when the presentation backend performs its own modal hit testing
     * and event swallowing. UIService must not add BlockInputEvents in that
     * case because it can interrupt the backend's event bubble path.
     */
    readonly handlesModalInput?: boolean;
    mount?(host: UIViewHost): void;
    bringToFront?(): void;
    dispose?(): void;
    onCreate?(): void;
    onOpen?(params: TParams): void;
    onRefresh?(params: TParams): void;
    onFocus?(): void;
    onBlur?(): void;
    onClose?(): void;
}

export interface UIRoute<TParams = void, TResult = void> {
    readonly id: string;
    readonly layer: UILayer;
    readonly mode: UIInstanceMode;
    readonly cache: UICachePolicy;
    readonly modal?: boolean;
    readonly create: (
        scope: LifetimeScope,
    ) => UIView<TParams> | Promise<UIView<TParams>>;
    readonly __resultType?: TResult;
}

export interface UIHandle<TResult = void> extends IDisposable {
    readonly routeId: string;
    readonly result: Promise<TResult | undefined>;
    close(result?: TResult): void;
}

export interface IUIService extends IDisposable {
    register<TParams, TResult>(route: UIRoute<TParams, TResult>): void;
    open<TParams, TResult>(
        routeId: string,
        params: TParams,
        ownerScope: LifetimeScope,
    ): Promise<UIHandle<TResult>>;
    closeTop(result?: unknown): boolean;
    closeRoute(routeId: string): void;
}
