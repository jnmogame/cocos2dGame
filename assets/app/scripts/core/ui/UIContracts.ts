import type { Node } from 'cc';
import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import type {
    ScopedUI,
    UIContract,
    UIRouteReference,
} from './ScopedUI';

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

export const UI_ORDER_MIN = -10_000;
export const UI_ORDER_MAX = 10_000;

/**
 * Common local ordering values inside one UILayer. Layer order always wins;
 * this value only orders content that belongs to the same semantic layer.
 */
export const UIOrder = Object.freeze({
    Background: -1_000,
    Default: 0,
    Foreground: 1_000,
});

export function normalizeUIOrder(order: number = UIOrder.Default): number {
    if (!Number.isInteger(order)
        || order < UI_ORDER_MIN
        || order > UI_ORDER_MAX) {
        throw new Error(
            `UI order must be an integer between ${UI_ORDER_MIN} and ${UI_ORDER_MAX}.`,
        );
    }
    return order;
}

export interface UIViewHost {
    readonly layer: UILayer;
    readonly order: number;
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
    /**
     * Detaches a reusable instance without destroying its state. Required by
     * routes using the `instance` cache policy when the backend owns mounting.
     */
    unmount?(): void;
    /**
     * Called after onOpen/onRefresh so the presentation backend can run one
     * layout pass once content has been bound.
     */
    settleLayout?(): void;
    bringToFront?(): void;
    setOrder?(order: number): void;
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
    readonly order?: number;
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
    readonly order: number;
    readonly result: Promise<TResult | undefined>;
    setOrder(order: number): void;
    close(result?: TResult): void;
}

export interface UIRenderPlacement {
    readonly name: string;
    readonly layer: UILayer;
    readonly order: number;
    readonly modal: boolean;
}

/**
 * Backend-neutral mount returned by the shared render hierarchy.
 */
export interface UIRenderMount extends IDisposable {
    readonly node: Node;
    readonly order: number;
    bringToFront(): void;
    setOrder(order: number): void;
}

/**
 * Allows UIService to place native Creator nodes in the same ordered tree as
 * another presentation backend without depending on that backend directly.
 */
export interface IUIRenderBridge {
    mountNative(node: Node, placement: UIRenderPlacement): UIRenderMount;
}

export interface NativeUIHostOptions {
    readonly name?: string;
    readonly layer: UILayer;
    readonly order?: number;
    readonly modal?: boolean;
}

export interface NativeUIHost extends UIRenderMount {
    add(node: Node): void;
}

export interface UIServiceStats {
    readonly routes: number;
    readonly instances: number;
    readonly cachedInstances: number;
    readonly pendingSingletons: number;
}

export interface IUIService extends IDisposable {
    register<TParams, TResult>(
        route: UIRoute<TParams, TResult>,
        ownerScope?: LifetimeScope,
    ): IDisposable;
    open<TParams, TResult>(
        route: UIContract<TParams, TResult>,
        params: TParams,
        ownerScope: LifetimeScope,
    ): Promise<UIHandle<TResult>>;
    open<TParams, TResult>(
        route: UIRouteReference,
        params: TParams,
        ownerScope: LifetimeScope,
    ): Promise<UIHandle<TResult>>;
    createNativeHost(
        options: NativeUIHostOptions,
        ownerScope: LifetimeScope,
    ): NativeUIHost;
    scoped(ownerScope: LifetimeScope): ScopedUI;
    stats(): UIServiceStats;
    hasRoute(route: UIRouteReference): boolean;
    isOpen(route: UIRouteReference): boolean;
    closeTop(result?: unknown): boolean;
    close<TParams = void, TResult = void>(
        route: UIContract<TParams, TResult> | UIRouteReference,
        result?: TResult,
    ): boolean;
    closeRoute(routeId: string, result?: unknown): boolean;
}
