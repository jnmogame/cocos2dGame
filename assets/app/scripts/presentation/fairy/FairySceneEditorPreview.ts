import {
    Asset,
    AssetManager,
    assetManager,
    CCObjectFlags,
    ImageAsset,
    Node,
    SpriteFrame,
    Texture2D,
} from 'cc';
import { GComponent, UIPackage } from 'fairygui-cc';
import { IDisposable } from '../../core/lifecycle/Disposable';

export interface FairyEditorAsset {
    readonly path: string;
    readonly uuid: string;
}

export interface FairyEditorPackage {
    readonly id: string;
    readonly name: string;
    readonly path: string;
    readonly dependencies: readonly {
        readonly id: string;
        readonly name: string;
    }[];
    readonly components: readonly string[];
    readonly assets: readonly FairyEditorAsset[];
}

export interface FairyEditorCatalog {
    readonly schemaVersion: 1;
    readonly revision: string;
    readonly bundle: string;
    readonly packages: readonly FairyEditorPackage[];
}

interface PreviewPackageRecord {
    readonly descriptor: FairyEditorPackage;
    promise: Promise<UIPackage>;
    pkg?: UIPackage;
    references: number;
}

interface EditorBundleLike {
    load(
        path: string,
        type: typeof Asset,
        onProgress: unknown,
        onComplete: (error: Error | null, asset?: Asset) => void,
    ): void;
    get(
        path: string,
        type?: new (...args: any[]) => Asset,
    ): Asset | null;
}

/**
 * Editor-only package loader. The extension passes UUIDs obtained from
 * AssetDB; the preview never reads source files and never persists generated
 * GComponent nodes into the Scene.
 */
export class FairySceneEditorPreviewService {
    private static active?: FairySceneEditorPreviewService;

    public static configure(
        catalog: FairyEditorCatalog,
    ): FairySceneEditorPreviewService {
        if (!this.active || this.active.catalog.revision !== catalog.revision) {
            this.active?.dispose();
            this.active = new FairySceneEditorPreviewService(catalog);
        }
        return this.active;
    }

    public static disposeActive(): void {
        this.active?.dispose();
        this.active = undefined;
    }

    private readonly byPath = new Map<string, FairyEditorPackage>();
    private readonly byId = new Map<string, FairyEditorPackage>();
    private readonly assetsByPath = new Map<string, FairyEditorAsset>();
    private readonly loadedAssetsByPath = new Map<string, Asset>();
    private readonly records = new Map<string, PreviewPackageRecord>();
    private readonly bundle: AssetManager.Bundle;
    private _disposed = false;

    private constructor(public readonly catalog: FairyEditorCatalog) {
        for (const descriptor of catalog.packages) {
            this.byPath.set(descriptor.path, descriptor);
            this.byId.set(descriptor.id, descriptor);
            for (const asset of descriptor.assets) {
                this.addAssetAlias(asset.path, asset);
            }
        }

        this.bundle = new AssetManager.Bundle();
        const bundle = this.bundle as unknown as EditorBundleLike;
        bundle.load = (
            path,
            _type,
            onProgress,
            onComplete,
        ) => {
            const asset = this.findAsset(path);
            if (!asset) {
                onComplete(new Error(
                    `FairyGUI editor preview cannot resolve asset "${path}".`,
                ));
                return;
            }
            assetManager.loadAny(
                { uuid: asset.uuid },
                (error: Error | null, loaded: Asset) => {
                    if (!error && typeof onProgress === 'function') {
                        (onProgress as (
                            finished: number,
                            total: number,
                            item: unknown,
                        ) => void)(1, 1, { uuid: asset.uuid });
                    }
                    if (!error && loaded) {
                        this.cacheLoadedAsset(asset.path, loaded);
                        this.cacheLoadedAsset(path, loaded);
                    }
                    onComplete(error, loaded);
                },
            );
        };
        bundle.get = (
            path: string,
            type?: new (...args: any[]) => Asset,
        ): Asset | null => {
            const loaded = this.findLoadedAsset(path);
            return loaded
                ? this.coerceLoadedAsset(loaded, type)
                : null;
        };
    }

    public async create(
        packagePath: string,
        componentName: string,
        parent: Node,
    ): Promise<IDisposable> {
        if (this._disposed) {
            throw new Error('FairyGUI editor preview service is disposed.');
        }
        const descriptor = this.byPath.get(packagePath);
        if (!descriptor) {
            throw new Error(
                `FairyGUI package "${packagePath}" is absent from the editor catalog.`,
            );
        }
        if (descriptor.components.indexOf(componentName) < 0) {
            throw new Error(
                `FairyGUI component "${descriptor.name}/${componentName}" `
                + 'is absent from the editor catalog.',
            );
        }

        const retained = await this.retainClosure(descriptor);
        let component: GComponent | undefined;
        try {
            const record = this.records.get(descriptor.id);
            const object = record?.pkg?.createObject(componentName);
            if (!(object instanceof GComponent)) {
                object?.dispose();
                throw new Error(
                    `FairyGUI object "${descriptor.name}/${componentName}" `
                    + 'does not exist or is not a GComponent.',
                );
            }
            component = object;
            component.node.name = '__FairyScenePreview__';
            this.markPreviewNode(component.node);

            /*
             * Do not rely on the FairyGUI root being a direct child of the
             * authored node. GObject owns its local transform and Creator's
             * edit-mode gizmo does not reliably invalidate that mixed
             * hierarchy. A hidden sibling host mirrors the authored node and
             * leaves FairyGUI's own local transform untouched.
             */
            const host = new Node('__FairyScenePreviewHost__');
            this.markPreviewNode(host);
            component.node.setParent(host);
            component.node.setPosition(0, 0, 0);
            this.setLayerRecursively(host, parent.layer);
            return new EditorPreviewHandle(
                component,
                host,
                parent,
                () => this.release(retained),
            );
        } catch (error: unknown) {
            component?.dispose();
            this.release(retained);
            throw error;
        }
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        for (const record of this.records.values()) {
            record.references = 0;
            this.removePackage(record);
        }
        this.records.clear();
        this.loadedAssetsByPath.clear();
    }

    private async retainClosure(
        entry: FairyEditorPackage,
    ): Promise<readonly PreviewPackageRecord[]> {
        const descriptors: FairyEditorPackage[] = [];
        const visited = new Set<string>();
        const visit = (descriptor: FairyEditorPackage) => {
            if (visited.has(descriptor.id)) {
                return;
            }
            visited.add(descriptor.id);
            for (const dependency of descriptor.dependencies) {
                const target = this.byId.get(dependency.id);
                if (!target) {
                    throw new Error(
                        `FairyGUI preview dependency "${dependency.name}" `
                        + `(${dependency.id}) is missing.`,
                    );
                }
                visit(target);
            }
            descriptors.push(descriptor);
        };
        visit(entry);

        const retained: PreviewPackageRecord[] = [];
        try {
            for (const descriptor of descriptors) {
                const record = this.getOrCreateRecord(descriptor);
                await record.promise;
                record.references += 1;
                retained.push(record);
            }
            return retained;
        } catch (error: unknown) {
            this.release(retained);
            throw error;
        }
    }

    private getOrCreateRecord(
        descriptor: FairyEditorPackage,
    ): PreviewPackageRecord {
        const existing = this.records.get(descriptor.id);
        if (existing) {
            return existing;
        }
        const record = {
            descriptor,
            references: 0,
        } as PreviewPackageRecord;
        record.promise = new Promise<UIPackage>((resolve, reject) => {
            UIPackage.loadPackage(
                this.bundle,
                descriptor.path,
                (error: unknown, pkg: UIPackage) => {
                    if (error || !pkg) {
                        reject(error ?? new Error(
                            `FairyGUI preview package "${descriptor.name}" `
                            + 'returned no package.',
                        ));
                        return;
                    }
                    record.pkg = pkg;
                    if (this._disposed) {
                        this.removePackage(record);
                        reject(new Error(
                            `FairyGUI preview package "${descriptor.name}" `
                            + 'finished loading after the preview was disposed.',
                        ));
                        return;
                    }
                    resolve(pkg);
                },
            );
        }).catch((error: unknown) => {
            this.records.delete(descriptor.id);
            throw error;
        });
        this.records.set(descriptor.id, record);
        return record;
    }

    private release(records: readonly PreviewPackageRecord[]): void {
        for (let index = records.length - 1; index >= 0; index -= 1) {
            const record = records[index];
            record.references = Math.max(0, record.references - 1);
            if (record.references === 0) {
                this.removePackage(record);
                this.records.delete(record.descriptor.id);
            }
        }
    }

    private removePackage(record: PreviewPackageRecord): void {
        const pkg = record.pkg;
        record.pkg = undefined;
        if (!pkg) {
            return;
        }
        try {
            if (UIPackage.getById(pkg.id) === pkg) {
                UIPackage.removePackage(pkg.id);
            } else {
                pkg.dispose();
            }
        } catch {
            pkg.dispose();
        }
    }

    private addAssetAlias(path: string, asset: FairyEditorAsset): void {
        const normalized = this.normalizePath(path);
        this.assetsByPath.set(normalized, asset);
        this.assetsByPath.set(normalized.replace(/\.[^/.]+$/u, ''), asset);
    }

    private cacheLoadedAsset(path: string, asset: Asset): void {
        const normalized = this.normalizePath(path);
        this.loadedAssetsByPath.set(normalized, asset);
        this.loadedAssetsByPath.set(
            normalized.replace(/\.[^/.]+$/u, ''),
            asset,
        );
    }

    private findLoadedAsset(path: string): Asset | undefined {
        const normalized = this.normalizePath(path);
        return this.loadedAssetsByPath.get(normalized)
            ?? this.loadedAssetsByPath.get(
                normalized.replace(/\.[^/.]+$/u, ''),
            );
    }

    private coerceLoadedAsset(
        asset: Asset,
        type?: new (...args: any[]) => Asset,
    ): Asset | null {
        if (type === ImageAsset) {
            if (asset instanceof ImageAsset) {
                return asset;
            }
            if (asset instanceof Texture2D) {
                return asset.image;
            }
            if (asset instanceof SpriteFrame) {
                return (asset.texture as Texture2D).image;
            }
            return null;
        }
        if (!type || asset instanceof type) {
            return asset;
        }
        return null;
    }

    private findAsset(path: string): FairyEditorAsset | undefined {
        const normalized = this.normalizePath(path);
        return this.assetsByPath.get(normalized)
            ?? this.assetsByPath.get(normalized.replace(/\.[^/.]+$/u, ''));
    }

    private normalizePath(path: string): string {
        return path.replace(/\\/gu, '/').replace(/^\/+/u, '');
    }

    private setLayerRecursively(node: Node, layer: number): void {
        node.layer = layer;
        for (const child of node.children) {
            this.setLayerRecursively(child, layer);
        }
    }

    private markPreviewNode(node: Node): void {
        node._objFlags |= (
            CCObjectFlags.DontSave
            | CCObjectFlags.EditorOnly
            | CCObjectFlags.HideInHierarchy
        );
    }
}

class EditorPreviewHandle implements IDisposable {
    private _disposed = false;
    private readonly syncTransform = (): void => {
        if (!this._disposed) {
            this.host.setRTS(
                this.source.rotation,
                this.source.position,
                this.source.scale,
            );
        }
    };
    private readonly syncParent = (): void => {
        if (!this._disposed) {
            this.attachHost();
        }
    };
    private readonly syncLayer = (): void => {
        if (!this._disposed) {
            this.setLayerRecursively(this.host, this.source.layer);
        }
    };

    public constructor(
        private readonly component: GComponent,
        private readonly host: Node,
        private readonly source: Node,
        private readonly release: () => void,
    ) {
        source.on(
            Node.EventType.TRANSFORM_CHANGED,
            this.syncTransform,
            this,
        );
        source.on(
            Node.EventType.PARENT_CHANGED,
            this.syncParent,
            this,
        );
        source.on(
            Node.EventType.LAYER_CHANGED,
            this.syncLayer,
            this,
        );
        this.attachHost();
        this.syncLayer();
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.source.off(
            Node.EventType.TRANSFORM_CHANGED,
            this.syncTransform,
            this,
        );
        this.source.off(
            Node.EventType.PARENT_CHANGED,
            this.syncParent,
            this,
        );
        this.source.off(
            Node.EventType.LAYER_CHANGED,
            this.syncLayer,
            this,
        );
        this.component.dispose();
        if (this.host.isValid) {
            this.host.destroy();
        }
        this.release();
    }

    private attachHost(): void {
        const parent = this.source.parent;
        if (!parent) {
            this.host.removeFromParent();
            return;
        }
        if (this.host.parent !== parent) {
            this.host.setParent(parent);
        }
        this.syncTransform();
    }

    private setLayerRecursively(node: Node, layer: number): void {
        node.layer = layer;
        for (const child of node.children) {
            this.setLayerRecursively(child, layer);
        }
    }
}
