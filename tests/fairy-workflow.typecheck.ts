import {
    FairySceneNode,
    createFairyRoute,
} from '../assets/app/scripts/presentation/fairy';
import type { IFairyGUIService } from
    '../assets/app/scripts/presentation/fairy/FairyGUIService';
import { FAIRY } from
    '../assets/app/scripts/generated/fairy/FairyCatalog.generated';
import {
    UICachePolicy,
    UIInstanceMode,
    UILayer,
} from '../assets/app/scripts/core/ui/UIContracts';

/**
 * Compile-only acceptance test for the public FairyGUI workflow.
 * The generated UI type must flow through both dynamic routes and Scene nodes
 * without casts, Binder calls or hand-authored package definitions.
 */
export function createMainMenuRoute(
    fairy: IFairyGUIService,
): ReturnType<typeof createFairyRoute> {
    return createFairyRoute(fairy, {
        screen: FAIRY.MainMenu.MainMenu,
        layer: UILayer.Window,
        mode: 'singleton' satisfies UIInstanceMode,
        cache: 'none' satisfies UICachePolicy,
        hooks: {
            onCreate: (view) => {
                view.m_startBtn.touchable = true;
            },
        },
    });
}

export function bindMainMenuScene(node: FairySceneNode): void {
    node.onReady(FAIRY.MainMenu.MainMenu, (view) => {
        view.m_startBtn.touchable = true;
    });
}
