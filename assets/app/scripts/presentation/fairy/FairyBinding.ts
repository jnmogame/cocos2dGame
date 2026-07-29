import {
    Controller,
    GComponent,
    GObject,
} from 'fairygui-cc';

export type FairyObjectConstructor<TObject extends GObject> =
    new () => TObject;

/**
 * Runtime-checked counterpart of FairyGUI Editor's generated string types.
 * A changed child name or object type fails while opening the route instead of
 * producing a later null-reference error.
 */
export function requireFairyChild<TObject extends GObject>(
    component: GComponent,
    name: string,
    objectType: FairyObjectConstructor<TObject>,
): TObject {
    const child = component.getChild(name);
    if (!(child instanceof objectType)) {
        throw new Error(
            `FairyGUI component "${component.resourceURL || component.name}" `
            + `requires child "${name}" of type "${objectType.name}".`,
        );
    }
    return child;
}

export function requireFairyController(
    component: GComponent,
    name: string,
): Controller {
    const controller = component.getController(name);
    if (!controller) {
        throw new Error(
            `FairyGUI component "${component.resourceURL || component.name}" `
            + `requires controller "${name}".`,
        );
    }
    return controller;
}
