export class BlockInputEvents {}
export class Asset {
    public isValid = true;
}
export class SceneAsset extends Asset {}

export namespace AssetManager {
    export interface RequestItem {}

    export class Bundle {
        public constructor(public readonly name = '') {}

        public release(_path: string, _type?: unknown): void {}

        public load<T extends Asset>(
            path: string,
            type: new (...args: any[]) => T,
            complete: (error: Error | null, asset: T) => void,
        ): void;
        public load<T extends Asset>(
            path: string,
            type: new (...args: any[]) => T,
            onProgress: (finished: number, total: number) => void,
            complete: (error: Error | null, asset: T) => void,
        ): void;
        public load(
            _path: string,
            _type: new (...args: any[]) => Asset,
            ...callbacks: unknown[]
        ): void {
            const complete = callbacks[callbacks.length - 1] as (
                error: Error | null,
                asset?: Asset,
            ) => void;
            complete(new Error('Mock bundle load is not configured.'));
        }

        public preload(
            _path: string,
            _type: unknown,
            complete: (error: Error | null) => void,
        ): void {
            complete(null);
        }

        public loadScene(
            _name: string,
            complete: (
                error: Error | null,
                sceneAsset?: SceneAsset,
            ) => void,
        ): void {
            complete(null, new SceneAsset());
        }
    }
}

type BundleLoader = (
    name: string,
    complete: (error: Error | null, bundle?: AssetManager.Bundle) => void,
) => void;

class MockAssetManager {
    public readonly releasedAssets: Asset[] = [];
    public readonly removedBundles: AssetManager.Bundle[] = [];
    private readonly bundles = new Map<string, AssetManager.Bundle>();
    private bundleLoader?: BundleLoader;

    public reset(): void {
        this.releasedAssets.length = 0;
        this.removedBundles.length = 0;
        this.bundles.clear();
        this.bundleLoader = undefined;
    }

    public setBundleLoader(loader: BundleLoader): void {
        this.bundleLoader = loader;
    }

    public addBundle(bundle: AssetManager.Bundle): void {
        this.bundles.set(bundle.name, bundle);
    }

    public getBundle(name: string): AssetManager.Bundle | undefined {
        return this.bundles.get(name);
    }

    public loadBundle(
        name: string,
        complete: (
            error: Error | null,
            bundle: AssetManager.Bundle,
        ) => void,
    ): void {
        if (!this.bundleLoader) {
            complete(
                new Error('Mock AssetManager bundle loader is not configured.'),
                undefined as unknown as AssetManager.Bundle,
            );
            return;
        }
        this.bundleLoader(name, (error, bundle) => {
            if (!error && bundle) {
                this.bundles.set(name, bundle);
            }
            complete(
                error,
                bundle as AssetManager.Bundle,
            );
        });
    }

    public removeBundle(bundle: AssetManager.Bundle): void {
        this.removedBundles.push(bundle);
        if (this.bundles.get(bundle.name) === bundle) {
            this.bundles.delete(bundle.name);
        }
    }

    public releaseAsset(asset: Asset): void {
        this.releasedAssets.push(asset);
    }
}

export const assetManager = new MockAssetManager();

class MockDirector {
    public reset(): void {}

    public preloadScene(
        _name: string,
        complete: (error?: Error | null) => void,
    ): void {
        complete(null);
    }

    public loadScene(
        _name: string,
        complete: (error?: Error | null) => void,
    ): void {
        complete(null);
    }

    public runScene(
        _scene: SceneAsset,
        _onBeforeLoadScene?: (() => void) | undefined,
        onLaunched?: (error?: Error | null) => void,
    ): void {
        onLaunched?.(null);
    }
}

export const director = new MockDirector();

export class Node {
    public isValid = true;
    public parent: Node | null = null;
    public readonly children: Node[] = [];
    private readonly components: unknown[] = [];

    public constructor(public name = '') {}

    public setParent(parent: Node | null): void {
        this.removeFromParent();
        this.parent = parent;
        parent?.children.push(this);
    }

    public removeFromParent(): void {
        if (!this.parent) {
            return;
        }
        const index = this.parent.children.indexOf(this);
        if (index >= 0) {
            this.parent.children.splice(index, 1);
        }
        this.parent = null;
    }

    public addComponent<T>(type: new () => T): T {
        const component = new type();
        this.components.push(component);
        return component;
    }

    public getComponent<T>(type: new () => T): T | null {
        return this.components.find(
            (component) => component instanceof type,
        ) as T | undefined ?? null;
    }

    public destroy(): void {
        if (!this.isValid) {
            return;
        }
        this.isValid = false;
        this.removeFromParent();
        for (const child of this.children.slice()) {
            child.destroy();
        }
        this.children.length = 0;
    }
}
