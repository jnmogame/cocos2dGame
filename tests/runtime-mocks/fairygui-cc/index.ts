type PackageLoader = (
    bundle: unknown,
    path: string,
    complete: (error: unknown, pkg?: UIPackage) => void,
) => void;

export class GComponent {}

export class UIPackage {
    private static readonly packages = new Map<string, UIPackage>();
    private static loader?: PackageLoader;

    public disposed = false;

    public constructor(
        public readonly id: string,
        public readonly name: string,
        public readonly dependencies: readonly {
            readonly id: string;
            readonly name: string;
        }[] = [],
    ) {}

    public static setLoader(loader: PackageLoader): void {
        this.loader = loader;
    }

    public static reset(): void {
        this.packages.clear();
        this.loader = undefined;
    }

    public static loadPackage(
        bundle: unknown,
        path: string,
        ...callbacks: unknown[]
    ): void {
        const complete = callbacks[callbacks.length - 1] as (
            error: unknown,
            pkg?: UIPackage,
        ) => void;
        if (!this.loader) {
            complete(new Error('Mock UIPackage loader is not configured.'));
            return;
        }
        this.loader(bundle, path, (error, pkg) => {
            if (!error && pkg) {
                this.packages.set(pkg.id, pkg);
            }
            complete(error, pkg);
        });
    }

    public static getById(id: string): UIPackage | undefined {
        return this.packages.get(id);
    }

    public static removePackage(id: string): void {
        const pkg = this.packages.get(id);
        this.packages.delete(id);
        pkg?.dispose();
    }

    public dispose(): void {
        this.disposed = true;
        if (UIPackage.packages.get(this.id) === this) {
            UIPackage.packages.delete(this.id);
        }
    }
}
