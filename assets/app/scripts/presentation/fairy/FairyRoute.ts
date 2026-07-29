import { GComponent, UIPackage } from 'fairygui-cc';
import { LifetimeScope } from '../../core/lifecycle/LifetimeScope';
import {
    UICachePolicy,
    UIInstanceMode,
    UILayer,
    UIRoute,
} from '../../core/ui/UIContracts';
import {
    FairyViewHooks,
    FairyViewLayout,
    IFairyGUIService,
} from './FairyGUIService';
import { FairyPackageDefinition } from './FairyPackageService';

export interface FairyRouteDefinition<
    TParams,
    TComponent extends GComponent,
> {
    readonly id: string;
    readonly layer: UILayer;
    readonly order?: number;
    readonly mode: UIInstanceMode;
    readonly cache: UICachePolicy;
    readonly modal?: boolean;
    readonly package: FairyPackageDefinition;
    readonly component: string;
    readonly layout?: FairyViewLayout;
    readonly userClass?: new () => TComponent;
    readonly beforeCreate?: (pkg: UIPackage) => void;
    readonly createHooks?: (
        scope: LifetimeScope,
    ) => FairyViewHooks<TParams, TComponent>;
}

/**
 * Converts a FairyGUI package component into a normal UIService route.
 * Callers continue to navigate through IUIService and never touch GRoot.
 */
export function createFairyRoute<
    TParams,
    TResult = void,
    TComponent extends GComponent = GComponent,
>(
    fairy: IFairyGUIService,
    definition: FairyRouteDefinition<TParams, TComponent>,
): UIRoute<TParams, TResult> {
    return {
        id: definition.id,
        layer: definition.layer,
        order: definition.order,
        mode: definition.mode,
        cache: definition.cache,
        modal: definition.modal,
        create: (scope) => fairy.createView<TParams, TComponent>(
            definition.package,
            definition.component,
            scope,
            {
                layout: definition.layout,
                userClass: definition.userClass,
                beforeCreate: definition.beforeCreate,
                hooks: definition.createHooks?.(scope),
            },
        ),
    };
}
