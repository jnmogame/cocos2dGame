import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';

export interface FeatureInstaller<TContext> {
    /**
     * Stable identifier used by diagnostics and composition tests.
     */
    readonly id: string;
    /**
     * The feature's only composition entry point.
     */
    install(
        context: TContext,
        scope: LifetimeScope,
    ): void | Promise<void>;
}

export interface InstalledFeatureSet extends IDisposable {
    readonly ids: readonly string[];
}

export class FeatureInstallationError extends Error {
    public constructor(
        public readonly featureId: string,
        public readonly cause: unknown,
    ) {
        super(`Feature "${featureId}" failed to install.`);
        this.name = 'FeatureInstallationError';
    }
}

class ManagedFeatureSet implements InstalledFeatureSet {
    public constructor(
        public readonly ids: readonly string[],
        private readonly scope: LifetimeScope,
    ) {}

    public get disposed(): boolean {
        return this.scope.disposed;
    }

    public dispose(): void {
        this.scope.dispose();
    }
}

/**
 * Declares a feature composition boundary without introducing a global
 * registry. Bootstrap owns ordering; the feature owns its routes, presenters
 * and internal implementation.
 */
export function defineFeatureInstaller<TContext>(
    installer: FeatureInstaller<TContext>,
): Readonly<FeatureInstaller<TContext>> {
    if (!installer.id.trim()) {
        throw new Error('Feature installer id cannot be empty.');
    }
    return Object.freeze({ ...installer });
}

/**
 * Installs a complete feature list transactionally. Every installer receives
 * its own child scope. If one installer fails, all previously installed
 * features are disposed in reverse order before the error escapes.
 */
export async function installFeatureSet<TContext>(
    installers: readonly FeatureInstaller<TContext>[],
    context: TContext,
    parentScope: LifetimeScope,
): Promise<InstalledFeatureSet> {
    const ids = installers.map((installer) => installer.id);
    const seen = new Set<string>();
    for (const id of ids) {
        if (!id.trim()) {
            throw new Error('Feature installer id cannot be empty.');
        }
        if (seen.has(id)) {
            throw new Error(`Feature installer id "${id}" is duplicated.`);
        }
        seen.add(id);
    }

    const featureSetScope = parentScope.createChild('features');
    try {
        for (const installer of installers) {
            const featureScope = featureSetScope.createChild(installer.id);
            try {
                await installer.install(context, featureScope);
            } catch (error: unknown) {
                throw new FeatureInstallationError(installer.id, error);
            }
        }
        return new ManagedFeatureSet(Object.freeze(ids.slice()), featureSetScope);
    } catch (error: unknown) {
        featureSetScope.dispose();
        throw error;
    }
}
