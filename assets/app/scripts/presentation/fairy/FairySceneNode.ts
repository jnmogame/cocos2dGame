import {
    _decorator,
    BufferAsset,
    Component,
    Enum,
} from 'cc';
import { EDITOR_NOT_IN_PREVIEW } from 'cc/env';
import { IDisposable } from '../../core/lifecycle/Disposable';
import { UILayer } from '../../core/ui/UIContracts';
import { FairyViewLayout } from './FairyGUIService';
import {
    FairyEditorCatalog,
    FairySceneEditorPreviewService,
} from './FairySceneEditorPreview';
import {
    FairySceneBindingSource,
    FairySceneNodeConfig,
    FairySceneRuntimeRegistry,
} from './FairySceneRuntime';

const {
    ccclass,
    disallowMultiple,
    executeInEditMode,
    menu,
    property,
} = _decorator;

export enum FairySceneLayer {
    Scene,
    HUD,
    Window,
    Popup,
    Guide,
    Toast,
    Loading,
    System,
}

export enum FairySceneLayout {
    Designed,
    FullScreen,
    SafeArea,
    Center,
}

Enum(FairySceneLayer);
Enum(FairySceneLayout);

const RUNTIME_LAYERS: readonly UILayer[] = [
    UILayer.Scene,
    UILayer.HUD,
    UILayer.Window,
    UILayer.Popup,
    UILayer.Guide,
    UILayer.Toast,
    UILayer.Loading,
    UILayer.System,
];

const RUNTIME_LAYOUTS: readonly FairyViewLayout[] = [
    'designed',
    'full-screen',
    'safe-area',
    'center',
];

/**
 * Serializable Scene authoring point for a FairyGUI component.
 *
 * The selected .bin reference exists only in the editor. Stable bundle/path/id
 * strings are serialized for builds, so FairyGUI assets remain in their Asset
 * Bundle and do not get relocated through a direct Scene dependency.
 */
@ccclass('FairySceneNode')
@executeInEditMode
@disallowMultiple
@menu('FairyGUI/Fairy Scene Node')
export class FairySceneNode extends Component implements FairySceneBindingSource {
    @property({
        type: BufferAsset,
        displayName: 'Package (.bin)',
        tooltip: 'Select a .bin under assets/bundles/fairy-ui.',
        editorOnly: true,
    })
    public packageBin: BufferAsset | null = null;

    @property({
        displayName: 'Component',
        tooltip: 'Managed by the FairyGUI Tools inspector.',
    })
    public componentName = '';

    @property({
        type: Enum(FairySceneLayer),
        displayName: 'UI Layer',
    })
    public uiLayer = FairySceneLayer.HUD;

    @property({
        displayName: 'Order',
        min: -10_000,
        max: 10_000,
        step: 1,
        slide: true,
    })
    public order = 0;

    @property({
        type: Enum(FairySceneLayout),
        displayName: 'Layout',
        tooltip: 'Designed follows this Cocos node transform.',
    })
    public layout = FairySceneLayout.Designed;

    @property({
        displayName: 'Modal Input',
        tooltip: 'Blocks input behind the FairyGUI container.',
    })
    public modal = false;

    @property({
        displayName: 'Preview In Editor',
        editorOnly: true,
    })
    public previewInEditor = true;

    @property({ visible: false })
    public bundleName = 'fairy-ui';

    @property({ visible: false })
    public packageId = '';

    @property({ visible: false })
    public packageName = '';

    @property({ visible: false })
    public packagePath = '';

    private runtimeRegistration?: IDisposable;
    private editorPreview?: IDisposable;
    private previewGeneration = 0;

    public onEnable(): void {
        if (EDITOR_NOT_IN_PREVIEW) {
            return;
        }
        if (!this.runtimeRegistration) {
            this.runtimeRegistration = FairySceneRuntimeRegistry.register(this);
        }
    }

    public lateUpdate(): void {
        if (!EDITOR_NOT_IN_PREVIEW && this.runtimeRegistration) {
            FairySceneRuntimeRegistry.sync(this);
        }
    }

    public onDisable(): void {
        this.previewGeneration += 1;
        this.editorPreview?.dispose();
        this.editorPreview = undefined;
        this.runtimeRegistration?.dispose();
        this.runtimeRegistration = undefined;
    }

    public getFairySceneConfig(): FairySceneNodeConfig {
        return {
            bundle: this.bundleName,
            packageId: this.packageId,
            packagePath: this.packagePath,
            componentName: this.componentName,
            layer: RUNTIME_LAYERS[this.uiLayer] ?? UILayer.HUD,
            order: this.order,
            layout: RUNTIME_LAYOUTS[this.layout] ?? 'designed',
            modal: this.modal,
        };
    }

    public reportFairySceneError(error: unknown): void {
        console.error(
            `[FairySceneNode:${this.node.name}] Failed to load `
            + `"${this.packageName || this.packagePath}/${this.componentName}".`,
            error,
        );
    }

    /**
     * Called only by the FairyGUI Tools Scene script.
     */
    public async refreshEditorPreview(
        catalog: FairyEditorCatalog,
    ): Promise<void> {
        if (!EDITOR_NOT_IN_PREVIEW) {
            return;
        }
        const generation = ++this.previewGeneration;
        this.editorPreview?.dispose();
        this.editorPreview = undefined;
        if (!this.enabledInHierarchy
            || !this.previewInEditor
            || !this.packagePath
            || !this.componentName) {
            return;
        }

        try {
            const preview = await FairySceneEditorPreviewService
                .configure(catalog)
                .create(this.packagePath, this.componentName, this.node);
            if (generation !== this.previewGeneration
                || !this.isValid
                || !this.enabledInHierarchy) {
                preview.dispose();
                return;
            }
            this.editorPreview = preview;
        } catch (error: unknown) {
            if (generation === this.previewGeneration) {
                this.reportFairySceneError(error);
            }
        }
    }

    /**
     * Called only by the FairyGUI Tools Scene script.
     */
    public clearEditorPreview(): void {
        this.previewGeneration += 1;
        this.editorPreview?.dispose();
        this.editorPreview = undefined;
    }

    /**
     * Called only by the FairyGUI Tools Scene script after all preview handles
     * have been cleared.
     */
    public disposeEditorPreviewRuntime(): void {
        FairySceneEditorPreviewService.disposeActive();
    }
}
