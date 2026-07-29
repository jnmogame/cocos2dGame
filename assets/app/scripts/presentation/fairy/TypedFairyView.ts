import {
    Controller,
    GComponent,
    GObject,
    Transition,
} from 'fairygui-cc';
import type { FairyScreenUrl } from '../../generated/fairy/FairyScreenCatalog.generated';
import type { FairyObjectConstructor } from './FairyBinding';

export type TypedFairyScreenUrl =
    Extract<FairyScreenUrl, keyof IGComponentGen>;

type ScreenContract<TUrl extends TypedFairyScreenUrl> =
    IGComponentGen[TUrl];

export type FairyChildPath<TUrl extends TypedFairyScreenUrl> =
    Extract<ScreenContract<TUrl>['com'], string>;

export type FairyControllerName<TUrl extends TypedFairyScreenUrl> =
    Extract<keyof ScreenContract<TUrl>['ctrl'], string>;

export type FairyControllerPage<
    TUrl extends TypedFairyScreenUrl,
    TController extends FairyControllerName<TUrl>,
> = Extract<ScreenContract<TUrl>['ctrl'][TController], string>;

export type FairyTransitionName<TUrl extends TypedFairyScreenUrl> =
    Extract<ScreenContract<TUrl>['trans'], string>;

/**
 * Strongly typed access to one generated FairyGUI screen.
 *
 * The .bin-generated screen URL chooses an IGComponentGen contract from the
 * editor-generated declarations. Child paths, controllers, pages and
 * transitions are checked by TypeScript and validated again at runtime.
 */
export class TypedFairyView<TUrl extends TypedFairyScreenUrl> {
    public constructor(
        public readonly url: TUrl,
        public readonly component: GComponent,
    ) {}

    public child<TObject extends GObject>(
        path: FairyChildPath<TUrl>,
        objectType: FairyObjectConstructor<TObject>,
    ): TObject {
        const child = this.component.getChildByPath(String(path));
        if (!(child instanceof objectType)) {
            throw new Error(
                `FairyGUI screen "${this.url}" requires child path `
                + `"${String(path)}" of type "${objectType.name}".`,
            );
        }
        return child;
    }

    public controller(
        name: FairyControllerName<TUrl>,
    ): Controller {
        const controller = this.component.getController(String(name));
        if (!controller) {
            throw new Error(
                `FairyGUI screen "${this.url}" requires controller `
                + `"${String(name)}".`,
            );
        }
        return controller;
    }

    public setControllerPage<
        TController extends FairyControllerName<TUrl>,
    >(
        controllerName: TController,
        page: FairyControllerPage<TUrl, TController>,
    ): void {
        const controller = this.controller(controllerName);
        const pageName = String(page);
        if (!controller.hasPage(pageName)) {
            throw new Error(
                `FairyGUI controller "${String(controllerName)}" on `
                + `"${this.url}" has no page "${pageName}".`,
            );
        }
        controller.selectedPage = pageName;
    }

    public transition(
        name: FairyTransitionName<TUrl>,
    ): Transition {
        const transition = this.component.getTransition(String(name));
        if (!transition) {
            throw new Error(
                `FairyGUI screen "${this.url}" requires transition `
                + `"${String(name)}".`,
            );
        }
        return transition;
    }
}
