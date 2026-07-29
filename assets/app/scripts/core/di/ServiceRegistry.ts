export interface ServiceToken<T> {
    readonly key: symbol;
    readonly name: string;
    readonly __type?: T;
}

type Factory<T> = (services: ServiceRegistry) => T;

interface Registration<T> {
    factory?: Factory<T>;
    instance?: T;
    resolved: boolean;
    resolving: boolean;
}

export function createServiceToken<T>(name: string): ServiceToken<T> {
    return Object.freeze({
        key: Symbol(name),
        name,
    });
}

/**
 * Small composition-root container. It is intentionally not exposed as a
 * global service locator; only Bootstrap and AppContext should resolve from it.
 */
export class ServiceRegistry {
    private readonly registrations = new Map<symbol, Registration<unknown>>();
    private sealed = false;

    public registerValue<T>(token: ServiceToken<T>, value: T): this {
        this.assertCanRegister(token);
        this.registrations.set(token.key, {
            instance: value,
            resolved: true,
            resolving: false,
        });
        return this;
    }

    public registerSingleton<T>(token: ServiceToken<T>, factory: Factory<T>): this {
        this.assertCanRegister(token);
        this.registrations.set(token.key, {
            factory,
            resolved: false,
            resolving: false,
        });
        return this;
    }

    public resolve<T>(token: ServiceToken<T>): T {
        const registration = this.registrations.get(token.key);
        if (!registration) {
            throw new Error(`Service "${token.name}" is not registered.`);
        }

        const typed = registration as Registration<T>;
        if (typed.resolved) {
            return typed.instance as T;
        }
        if (!typed.factory) {
            throw new Error(`Service "${token.name}" has no factory.`);
        }
        if (typed.resolving) {
            throw new Error(`Circular dependency while resolving "${token.name}".`);
        }

        typed.resolving = true;
        try {
            typed.instance = typed.factory(this);
            typed.resolved = true;
            return typed.instance;
        } finally {
            typed.resolving = false;
        }
    }

    public seal(): void {
        this.sealed = true;
    }

    private assertCanRegister<T>(token: ServiceToken<T>): void {
        if (this.sealed) {
            throw new Error('ServiceRegistry is sealed.');
        }
        if (this.registrations.has(token.key)) {
            throw new Error(`Service "${token.name}" is already registered.`);
        }
    }
}
