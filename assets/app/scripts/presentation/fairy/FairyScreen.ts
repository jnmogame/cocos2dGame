import type { GComponent } from 'fairygui-cc';
import type { FairyPackageDefinition } from './FairyPackageService';

export type FairyComponentConstructor<
    TComponent extends GComponent,
> = new () => TComponent;

/**
 * Complete generated description of one exported FairyGUI component.
 *
 * Feature code consumes this object as a single value. Package location,
 * generated component type and Binder order stay hidden in generated code.
 */
export interface FairyScreen<
    TComponent extends GComponent = GComponent,
> {
    readonly package: Readonly<FairyPackageDefinition>;
    readonly packageId: string;
    readonly packageName: string;
    readonly componentName: string;
    /**
     * Default logical UI route generated from Package and Component names.
     * Feature code consumes this value instead of duplicating string IDs.
     */
    readonly routeId: string;
    readonly url: string;
    readonly componentClass?: FairyComponentConstructor<TComponent>;
    readonly bind: () => void;
}

export type FairyScreenIndex = Readonly<Record<string, FairyScreen>>;

export function fairyScreenIndexKey(
    packageId: string,
    componentName: string,
): string {
    return `${packageId}/${componentName}`;
}

export function defineFairyScreen<
    TComponent extends GComponent = GComponent,
>(
    screen: FairyScreen<TComponent>,
): Readonly<FairyScreen<TComponent>> {
    if (!screen.packageId.trim()) {
        throw new Error('Generated FairyGUI screen has no package id.');
    }
    if (!screen.packageName.trim()) {
        throw new Error('Generated FairyGUI screen has no package name.');
    }
    if (!screen.componentName.trim()) {
        throw new Error('Generated FairyGUI screen has no component name.');
    }
    if (!screen.routeId.startsWith('ui/')) {
        throw new Error(
            `Generated FairyGUI screen "${screen.packageName}/`
            + `${screen.componentName}" has an invalid route id.`,
        );
    }
    if (!screen.url.startsWith('ui://')) {
        throw new Error(
            `Generated FairyGUI screen "${screen.packageName}/`
            + `${screen.componentName}" has an invalid URL.`,
        );
    }
    return Object.freeze({ ...screen });
}

/**
 * Makes generated Binder registration idempotent without adding another
 * application service. Failed binding can be retried on the next request.
 */
export function bindFairyOnce(bind: () => void): () => void {
    let bound = false;
    return () => {
        if (bound) {
            return;
        }
        bind();
        bound = true;
    };
}
