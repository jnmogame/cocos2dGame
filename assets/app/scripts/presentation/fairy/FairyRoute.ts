import type { GComponent } from 'fairygui-cc';
import { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import {
    UICachePolicy,
    UIInstanceMode,
    UILayer,
    UIRoute,
} from '../../core/ui/UIContracts';
import { UIContract } from '../../core/ui/ScopedUI';
import {
    FairyViewHooks,
    FairyViewLayout,
    IFairyGUIService,
} from './FairyGUIService';
import { FairyScreen } from './FairyScreen';

export interface FairyRouteDefinition<
    TParams,
    TComponent extends GComponent,
> {
    /**
     * Optional exceptional override. Normal routes use screen.routeId, which
     * is generated from the FairyGUI Package and Component names.
     */
    readonly id?: string;
    readonly layer: UILayer;
    readonly order?: number;
    readonly mode: UIInstanceMode;
    readonly cache: UICachePolicy;
    readonly modal?: boolean;
    readonly screen: FairyScreen<TComponent>;
    readonly layout?: FairyViewLayout;
    readonly hooks?: FairyViewHooks<TParams, TComponent>;
    readonly createHooks?: (
        scope: LifetimeScope,
    ) => FairyViewHooks<TParams, TComponent>;
}

export interface FairyUIContract<
    TParams,
    TResult,
    TComponent extends GComponent,
> extends FairyRouteDefinition<TParams, TComponent>,
    UIContract<TParams, TResult> {
    readonly id: string;
}

/**
 * Feature-owned, strongly typed FairyGUI identity and route configuration.
 * The generated screen remains the source of truth for the stable route ID.
 */
export function defineFairyUIContract<
    TParams = void,
    TResult = void,
    TComponent extends GComponent = GComponent,
>(
    definition: FairyRouteDefinition<TParams, TComponent>,
): Readonly<FairyUIContract<TParams, TResult, TComponent>> {
    return Object.freeze({
        ...definition,
        id: definition.id ?? definition.screen.routeId,
    });
}

/**
 * Converts a FairyGUI package component into a normal UIService route.
 * Callers continue to navigate through IUIService and never touch GRoot.
 */
export function createFairyRoute<
    TParams,
    TResult,
    TComponent extends GComponent,
>(
    fairy: IFairyGUIService,
    definition: FairyUIContract<TParams, TResult, TComponent>,
): UIRoute<TParams, TResult>;
export function createFairyRoute<
    TParams,
    TResult = void,
    TComponent extends GComponent = GComponent,
>(
    fairy: IFairyGUIService,
    definition: FairyRouteDefinition<TParams, TComponent>,
): UIRoute<TParams, TResult>;
export function createFairyRoute<
    TParams,
    TResult = void,
    TComponent extends GComponent = GComponent,
>(
    fairy: IFairyGUIService,
    definition: FairyRouteDefinition<TParams, TComponent>,
): UIRoute<TParams, TResult> {
    return {
        id: definition.id ?? definition.screen.routeId,
        layer: definition.layer,
        order: definition.order,
        mode: definition.mode,
        cache: definition.cache,
        modal: definition.modal,
        create: (scope) => fairy.createView<TParams, TComponent>(
            definition.screen.package,
            definition.screen.componentName,
            scope,
            {
                layout: definition.layout,
                userClass: definition.screen.componentClass,
                beforeCreate: definition.screen.bind,
                hooks: definition.hooks ?? definition.createHooks?.(scope),
            },
        ),
    };
}
