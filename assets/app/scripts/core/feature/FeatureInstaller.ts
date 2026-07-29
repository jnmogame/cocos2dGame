export interface FeatureInstaller<TContext> {
    /**
     * Stable identifier used by diagnostics and composition tests.
     */
    readonly id: string;
    /**
     * The feature's only composition entry point.
     */
    install(context: TContext): void | Promise<void>;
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
