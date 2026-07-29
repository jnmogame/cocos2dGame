import { DisposableAction, IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import { Logger } from '../logging/Logger';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type NetworkRetryMode = 'safe' | 'always' | 'never';

export interface RawHttpRequest {
    readonly method: HttpMethod;
    readonly url: string;
    readonly headers: Readonly<Record<string, string>>;
    readonly body?: string;
}

export interface RawHttpResponse {
    readonly status: number;
    readonly headers: Readonly<Record<string, string>>;
    readonly body: string;
}

export interface HttpTransport {
    send(request: RawHttpRequest, signal: AbortSignal): Promise<RawHttpResponse>;
}

export class FetchHttpTransport implements HttpTransport {
    public async send(
        request: RawHttpRequest,
        signal: AbortSignal,
    ): Promise<RawHttpResponse> {
        const response = await fetch(request.url, {
            method: request.method,
            headers: request.headers,
            body: request.body,
            signal,
        });
        const headers: Record<string, string> = {};
        response.headers.forEach((value, key) => {
            headers[key] = value;
        });
        return {
            status: response.status,
            headers,
            body: await response.text(),
        };
    }
}

export interface NetworkRequest<TResponse> {
    readonly method: HttpMethod;
    readonly path: string;
    readonly body?: unknown;
    readonly headers?: Readonly<Record<string, string>>;
    readonly timeoutSeconds?: number;
    readonly retries?: number;
    /**
     * `safe` retries GET/PUT/DELETE and POST/PATCH only with an idempotency key.
     */
    readonly retryMode?: NetworkRetryMode;
    readonly idempotencyKey?: string;
    readonly decode?: (response: RawHttpResponse) => TResponse;
}

export interface NetworkInterceptor {
    beforeSend?(
        request: RawHttpRequest,
        signal: AbortSignal,
    ): RawHttpRequest | Promise<RawHttpRequest>;
    afterReceive?(
        response: RawHttpResponse,
        signal: AbortSignal,
    ): RawHttpResponse | Promise<RawHttpResponse>;
}

export interface NetworkServiceOptions {
    readonly defaultTimeoutSeconds?: number;
    readonly maxRetries?: number;
    readonly maxBackoffSeconds?: number;
}

export interface NetworkServiceStats {
    readonly activeRequests: number;
    readonly interceptors: number;
}

export class HttpError extends Error {
    public constructor(
        public readonly status: number,
        public readonly responseBody: string,
        message = `HTTP request failed with status ${status}.`,
    ) {
        super(message);
        this.name = 'HttpError';
    }
}

export class NetworkTransportError extends Error {
    public constructor(
        message: string,
        public readonly cause: unknown,
    ) {
        super(message);
        this.name = 'NetworkTransportError';
    }
}

export class NetworkTimeoutError extends Error {
    public constructor(public readonly timeoutSeconds: number) {
        super(`HTTP request timed out after ${timeoutSeconds} seconds.`);
        this.name = 'NetworkTimeoutError';
    }
}

export class NetworkCancelledError extends Error {
    public constructor(message = 'HTTP request was cancelled.') {
        super(message);
        this.name = 'NetworkCancelledError';
    }
}

export class NetworkService implements IDisposable {
    private readonly interceptors: NetworkInterceptor[] = [];
    private readonly activeScopes = new Set<LifetimeScope>();
    private readonly defaultTimeoutSeconds: number;
    private readonly maxRetries: number;
    private readonly maxBackoffSeconds: number;
    private _disposed = false;
    private _baseUrl: string;
    private requestSequence = 0;

    public constructor(
        baseUrl: string,
        private readonly transport: HttpTransport,
        private readonly logger: Logger,
        options: NetworkServiceOptions = {},
    ) {
        this._baseUrl = normalizeBaseUrl(baseUrl);
        this.defaultTimeoutSeconds = finiteInRange(
            options.defaultTimeoutSeconds ?? 10,
            0.001,
            300,
            'Default HTTP timeout',
        );
        this.maxRetries = integerInRange(
            options.maxRetries ?? 3,
            0,
            10,
            'Maximum HTTP retries',
        );
        this.maxBackoffSeconds = finiteInRange(
            options.maxBackoffSeconds ?? 2,
            0.01,
            60,
            'Maximum HTTP retry backoff',
        );
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public setBaseUrl(value: string): void {
        this.assertActive();
        this._baseUrl = normalizeBaseUrl(value);
    }

    public addInterceptor(
        interceptor: NetworkInterceptor,
        ownerScope?: LifetimeScope,
    ): IDisposable {
        this.assertActive();
        this.interceptors.push(interceptor);
        let disposed = false;
        const registration: IDisposable = {
            get disposed(): boolean {
                return disposed;
            },
            dispose: () => {
                if (disposed) {
                    return;
                }
                disposed = true;
                const index = this.interceptors.indexOf(interceptor);
                if (index >= 0) {
                    this.interceptors.splice(index, 1);
                }
            },
        };
        return ownerScope?.own(registration) ?? registration;
    }

    public stats(): NetworkServiceStats {
        return {
            activeRequests: this.activeScopes.size,
            interceptors: this.interceptors.length,
        };
    }

    public async request<TResponse>(
        request: NetworkRequest<TResponse>,
        ownerScope: LifetimeScope,
    ): Promise<TResponse> {
        this.assertActive();
        const requestId = ++this.requestSequence;
        const retries = integerInRange(
            request.retries ?? 0,
            0,
            this.maxRetries,
            'HTTP retries',
        );
        const timeoutSeconds = finiteInRange(
            request.timeoutSeconds ?? this.defaultTimeoutSeconds,
            0.001,
            300,
            'HTTP timeout',
        );
        const maxAttempts = retries + 1;
        const scope = ownerScope.createChild(`http:${requestId}`);
        this.activeScopes.add(scope);

        try {
            let response: RawHttpResponse | undefined;
            let lastError: unknown;
            for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
                try {
                    response = await this.sendAttempt(
                        request,
                        scope,
                        requestId,
                        attempt,
                        timeoutSeconds,
                    );
                    if (response.status < 200 || response.status >= 300) {
                        throw new HttpError(response.status, response.body);
                    }
                    break;
                } catch (error: unknown) {
                    lastError = error;
                    if (scope.disposed
                        || attempt >= maxAttempts
                        || !this.shouldRetry(error, request)) {
                        throw error;
                    }
                    const delaySeconds = Math.min(
                        this.maxBackoffSeconds,
                        0.2 * 2 ** (attempt - 1),
                    );
                    this.logger.warn('Retrying HTTP request.', {
                        requestId,
                        attempt,
                        delaySeconds,
                        reason: errorName(error),
                    });
                    await this.wait(delaySeconds, scope);
                }
            }
            if (!response) {
                throw lastError ?? new Error('HTTP request produced no response.');
            }

            // Decoding is deliberately outside the retry loop. Parser and
            // business-contract errors must never replay a server operation.
            return request.decode
                ? request.decode(response)
                : decodeJson<TResponse>(response);
        } finally {
            this.activeScopes.delete(scope);
            scope.dispose();
        }
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        for (const scope of Array.from(this.activeScopes)) {
            scope.dispose();
        }
        this.activeScopes.clear();
        this.interceptors.length = 0;
    }

    private async sendAttempt<TResponse>(
        request: NetworkRequest<TResponse>,
        scope: LifetimeScope,
        requestId: number,
        attempt: number,
        timeoutSeconds: number,
    ): Promise<RawHttpResponse> {
        if (scope.disposed) {
            throw new NetworkCancelledError();
        }
        const controller = new AbortController();
        let timedOut = false;
        let finished = false;
        let rejectCancellation!: (error: NetworkCancelledError) => void;
        const cancellationPromise = new Promise<never>((_, reject) => {
            rejectCancellation = reject;
        });
        const abortOwner = scope.defer(() => {
            controller.abort();
            if (!finished && !timedOut) {
                rejectCancellation(new NetworkCancelledError());
            }
        });
        let rejectTimeout!: (error: NetworkTimeoutError) => void;
        const timeoutPromise = new Promise<never>((_, reject) => {
            rejectTimeout = reject;
        });
        const timeout = scheduleWallClock(timeoutSeconds, () => {
            timedOut = true;
            controller.abort();
            rejectTimeout(new NetworkTimeoutError(timeoutSeconds));
        });

        try {
            const operation = (async (): Promise<RawHttpResponse> => {
                let raw: RawHttpRequest = {
                    method: request.method,
                    url: resolveUrl(this._baseUrl, request.path),
                    headers: {
                        Accept: 'application/json',
                        ...(request.body === undefined
                            ? {}
                            : { 'Content-Type': 'application/json' }),
                        ...(request.idempotencyKey
                            ? { 'Idempotency-Key': request.idempotencyKey }
                            : {}),
                        ...request.headers,
                    },
                    body: request.body === undefined
                        ? undefined
                        : JSON.stringify(request.body),
                };
                const interceptors = this.interceptors.slice();
                for (const interceptor of interceptors) {
                    raw = await interceptor.beforeSend?.(
                        raw,
                        controller.signal,
                    ) ?? raw;
                    throwIfRequestAborted(
                        controller.signal,
                        timedOut,
                        timeoutSeconds,
                    );
                }

                const startedAt = monotonicNow();
                let response: RawHttpResponse;
                try {
                    response = await this.transport.send(raw, controller.signal);
                } catch (error: unknown) {
                    if (timedOut) {
                        throw new NetworkTimeoutError(timeoutSeconds);
                    }
                    if (scope.disposed || this._disposed) {
                        throw new NetworkCancelledError();
                    }
                    throw new NetworkTransportError(
                        `HTTP ${raw.method} transport failed.`,
                        error,
                    );
                }
                throwIfRequestAborted(
                    controller.signal,
                    timedOut,
                    timeoutSeconds,
                );

                for (const interceptor of interceptors) {
                    response = await interceptor.afterReceive?.(
                        response,
                        controller.signal,
                    ) ?? response;
                    throwIfRequestAborted(
                        controller.signal,
                        timedOut,
                        timeoutSeconds,
                    );
                }
                this.logger.debug('HTTP request completed.', {
                    requestId,
                    attempt,
                    method: raw.method,
                    status: response.status,
                    durationMs: monotonicNow() - startedAt,
                });
                return response;
            })();
            return await Promise.race([
                operation,
                timeoutPromise,
                cancellationPromise,
            ]);
        } finally {
            finished = true;
            timeout.dispose();
            abortOwner.dispose();
        }
    }

    private shouldRetry<TResponse>(
        error: unknown,
        request: NetworkRequest<TResponse>,
    ): boolean {
        const mode = request.retryMode ?? 'safe';
        if (mode === 'never' || error instanceof NetworkCancelledError) {
            return false;
        }
        if (!isRetryableFailure(error)) {
            return false;
        }
        if (mode === 'always') {
            return true;
        }
        if (request.method === 'GET'
            || request.method === 'PUT'
            || request.method === 'DELETE') {
            return true;
        }
        return Boolean(request.idempotencyKey);
    }

    private wait(seconds: number, scope: LifetimeScope): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            let settled = false;
            const timer = scheduleWallClock(seconds, () => {
                settled = true;
                resolve();
            });
            scope.defer(() => {
                timer.dispose();
                if (!settled) {
                    settled = true;
                    reject(new NetworkCancelledError('Network retry was cancelled.'));
                }
            });
        });
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('NetworkService is disposed.');
        }
    }
}

function isRetryableFailure(error: unknown): boolean {
    if (error instanceof HttpError) {
        return error.status === 408
            || error.status === 429
            || error.status >= 500;
    }
    return error instanceof NetworkTransportError
        || error instanceof NetworkTimeoutError;
}

function throwIfRequestAborted(
    signal: AbortSignal,
    timedOut: boolean,
    timeoutSeconds: number,
): void {
    if (!signal.aborted) {
        return;
    }
    if (timedOut) {
        throw new NetworkTimeoutError(timeoutSeconds);
    }
    throw new NetworkCancelledError();
}

function scheduleWallClock(
    seconds: number,
    callback: () => void,
): IDisposable {
    const timer = setTimeout(callback, seconds * 1000);
    return new DisposableAction(() => clearTimeout(timer));
}

function decodeJson<T>(response: RawHttpResponse): T {
    if (!response.body) {
        return undefined as T;
    }
    return JSON.parse(response.body) as T;
}

function normalizeBaseUrl(value: string): string {
    return value.replace(/\/+$/, '');
}

function resolveUrl(baseUrl: string, path: string): string {
    if (/^https?:\/\//i.test(path)) {
        return path;
    }
    return `${baseUrl}/${path.replace(/^\/+/, '')}`;
}

function finiteInRange(
    value: number,
    minimum: number,
    maximum: number,
    label: string,
): number {
    if (!Number.isFinite(value) || value < minimum || value > maximum) {
        throw new Error(`${label} must be between ${minimum} and ${maximum}.`);
    }
    return value;
}

function integerInRange(
    value: number,
    minimum: number,
    maximum: number,
    label: string,
): number {
    if (!Number.isInteger(value) || value < minimum || value > maximum) {
        throw new Error(
            `${label} must be an integer between ${minimum} and ${maximum}.`,
        );
    }
    return value;
}

function errorName(error: unknown): string {
    return error instanceof Error ? error.name : typeof error;
}

function monotonicNow(): number {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
}
