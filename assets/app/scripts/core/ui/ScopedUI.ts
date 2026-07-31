import type { LifetimeScope } from '../lifecycle/LifetimeScope';
import type {
    IUIService,
    UIHandle,
} from './UIContracts';

export interface UIContract<
    TParams = void,
    TResult = void,
> {
    readonly id: string;
    /**
     * Compile-time only fields. They make params/result inferable without
     * storing constructors or runtime schema objects in the contract.
     */
    readonly __paramsType?: (params: TParams) => TParams;
    readonly __resultType?: () => TResult;
}

export type UIRouteReference =
    | string
    | Readonly<{ id: string }>
    | Readonly<{ routeId: string }>;

export type UIOpenArguments<TParams> = [TParams] extends [void]
    ? [params?: TParams]
    : [params: TParams];

export interface ScopedUIEntry<
    TParams = void,
    TResult = void,
> {
    readonly contract: UIContract<TParams, TResult>;
    readonly id: string;
    open(...args: UIOpenArguments<TParams>): Promise<UIHandle<TResult>>;
    close(result?: TResult): boolean;
    isOpen(): boolean;
}

export function uiRouteId(reference: UIRouteReference): string {
    const id = typeof reference === 'string'
        ? reference
        : 'routeId' in reference
            ? reference.routeId
            : reference.id;
    if (!id.trim()) {
        throw new Error('UI route id cannot be empty.');
    }
    return id;
}

/**
 * Defines a stable, strongly typed business UI identity from a generated
 * FairyScreen, native descriptor, UIRoute, or exceptional string ID.
 */
export function defineUIContract<
    TParams = void,
    TResult = void,
>(
    reference: UIRouteReference,
): Readonly<UIContract<TParams, TResult>> {
    return Object.freeze({
        id: uiRouteId(reference),
    });
}

class ManagedScopedUIEntry<TParams, TResult>
implements ScopedUIEntry<TParams, TResult> {
    public readonly id: string;

    public constructor(
        private readonly ui: IUIService,
        private readonly ownerScope: LifetimeScope,
        public readonly contract: UIContract<TParams, TResult>,
    ) {
        this.id = contract.id;
    }

    public open(
        ...args: UIOpenArguments<TParams>
    ): Promise<UIHandle<TResult>> {
        return this.ui.open(
            this.contract,
            args[0] as TParams,
            this.ownerScope,
        );
    }

    public close(result?: TResult): boolean {
        return this.ui.close(this.contract, result);
    }

    public isOpen(): boolean {
        return this.ui.isOpen(this.contract);
    }
}

/**
 * Owner-bound UI facade. Feature and Scene code supplies its LifetimeScope
 * once, then opens strongly typed UI contracts without repeating IDs/scopes.
 */
export class ScopedUI {
    public constructor(
        private readonly ui: IUIService,
        public readonly ownerScope: LifetimeScope,
    ) {
        if (ownerScope.disposed) {
            throw new Error(
                `Cannot create ScopedUI for disposed scope "${ownerScope.name}".`,
            );
        }
    }

    public bind<TParams = void, TResult = void>(
        contract: UIContract<TParams, TResult>,
    ): ScopedUIEntry<TParams, TResult> {
        return new ManagedScopedUIEntry(this.ui, this.ownerScope, contract);
    }

    public open<TParams = void, TResult = void>(
        contract: UIContract<TParams, TResult>,
        ...args: UIOpenArguments<TParams>
    ): Promise<UIHandle<TResult>> {
        return this.ui.open(
            contract,
            args[0] as TParams,
            this.ownerScope,
        );
    }

    public close<TParams = void, TResult = void>(
        contract: UIContract<TParams, TResult>,
        result?: TResult,
    ): boolean {
        return this.ui.close(contract, result);
    }

    public isOpen<TParams = void, TResult = void>(
        contract: UIContract<TParams, TResult>,
    ): boolean {
        return this.ui.isOpen(contract);
    }
}
