import {
    instantiate,
    Node,
    Prefab,
} from 'cc';
import {
    AssetKey,
    IAssetService,
    RoutedAssetKey,
} from '../../core/assets/AssetTypes';
import { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import {
    UICachePolicy,
    UIInstanceMode,
    UILayer,
    UIRoute,
    UIView,
} from '../../core/ui/UIContracts';

export interface NativePrefabViewHooks<TParams> {
    readonly onCreate?: (node: Node, scope: LifetimeScope) => void;
    readonly onOpen?: (node: Node, params: TParams) => void;
    readonly onRefresh?: (node: Node, params: TParams) => void;
    readonly onFocus?: (node: Node) => void;
    readonly onBlur?: (node: Node) => void;
    readonly onClose?: (node: Node) => void;
    readonly onDispose?: (node: Node) => void;
}

export interface NativePrefabRouteDefinition<TParams> {
    readonly id?: string;
    readonly layer: UILayer;
    readonly order?: number;
    readonly mode: UIInstanceMode;
    readonly cache: UICachePolicy;
    readonly modal?: boolean;
    readonly prefab: AssetKey<Prefab> | RoutedAssetKey<Prefab>;
    readonly createHooks?: (
        scope: LifetimeScope,
    ) => NativePrefabViewHooks<TParams>;
}

/**
 * Native Creator Prefab adapter for UIService. Asset ownership, instance
 * lifetime, navigation and render ordering stay outside the feature View.
 */
export class NativePrefabView<TParams> implements UIView<TParams> {
    private _disposed = false;

    public constructor(
        public readonly node: Node,
        private readonly scope: LifetimeScope,
        private readonly hooks?: NativePrefabViewHooks<TParams>,
    ) {}

    public onCreate(): void {
        this.hooks?.onCreate?.(this.node, this.scope);
    }

    public onOpen(params: TParams): void {
        this.hooks?.onOpen?.(this.node, params);
    }

    public onRefresh(params: TParams): void {
        this.hooks?.onRefresh?.(this.node, params);
    }

    public onFocus(): void {
        this.hooks?.onFocus?.(this.node);
    }

    public onBlur(): void {
        this.hooks?.onBlur?.(this.node);
    }

    public onClose(): void {
        this.hooks?.onClose?.(this.node);
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.hooks?.onDispose?.(this.node);
    }
}

export function createNativePrefabRoute<TParams, TResult = void>(
    assets: IAssetService,
    definition: NativePrefabRouteDefinition<TParams>,
): UIRoute<TParams, TResult> {
    const id = definition.id
        ?? ('routeId' in definition.prefab
            ? definition.prefab.routeId
            : undefined);
    if (!id) {
        throw new Error(
            'Native Prefab UI requires an id or a generated routed Prefab key.',
        );
    }
    return {
        id,
        layer: definition.layer,
        order: definition.order,
        mode: definition.mode,
        cache: definition.cache,
        modal: definition.modal,
        create: async (scope) => {
            const handle = await assets.acquire(definition.prefab, scope);
            const node = instantiate(handle.asset);
            node.name = node.name || `NativePrefab:${id}`;
            return new NativePrefabView(
                node,
                scope,
                definition.createHooks?.(scope),
            );
        },
    };
}
