import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import { Logger } from '../logging/Logger';
import { TimeDomain, TimeService } from '../time/TimeService';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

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
    readonly decode?: (response: RawHttpResponse) => TResponse;
}

export interface NetworkInterceptor {
    beforeSend?(request: RawHttpRequest): RawHttpRequest | Promise<RawHttpRequest>;
    afterReceive?(response: RawHttpResponse): RawHttpResponse | Promise<RawHttpResponse>;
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

export class NetworkService implements IDisposable {
    private readonly interceptors: NetworkInterceptor[] = [];
    private _disposed = false;
    private _baseUrl: string;
    private requestSequence = 0;

    public constructor(
        baseUrl: string,
        private readonly transport: HttpTransport,
        private readonly time: TimeService,
        private readonly logger: Logger,
    ) {
        this._baseUrl = normalizeBaseUrl(baseUrl);
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public setBaseUrl(value: string): void {
        this._baseUrl = normalizeBaseUrl(value);
    }

    public addInterceptor(interceptor: NetworkInterceptor): IDisposable {
        this.interceptors.push(interceptor);
        let disposed = false;
        return {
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
    }

    public async request<TResponse>(
        request: NetworkRequest<TResponse>,
        ownerScope: LifetimeScope,
    ): Promise<TResponse> {
        this.assertActive();
        const requestId = ++this.requestSequence;
        const scope = ownerScope.createChild(`http:${requestId}`);
        const maxAttempts = Math.max(1, (request.retries ?? 0) + 1);

        try {
            let lastError: unknown;
            for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
                try {
                    const response = await this.sendAttempt(request, scope, requestId, attempt);
                    if (response.status < 200 || response.status >= 300) {
                        throw new HttpError(response.status, response.body);
                    }
                    return request.decode
                        ? request.decode(response)
                        : decodeJson<TResponse>(response);
                } catch (error: unknown) {
                    lastError = error;
                    if (
                        scope.disposed
                        || attempt >= maxAttempts
                        || !this.shouldRetry(error)
                    ) {
                        throw error;
                    }
                    const delaySeconds = Math.min(2, 0.2 * 2 ** (attempt - 1));
                    this.logger.warn('Retrying HTTP request.', {
                        requestId,
                        attempt,
                        delaySeconds,
                    });
                    await this.wait(delaySeconds, scope);
                }
            }
            throw lastError;
        } finally {
            scope.dispose();
        }
    }

    public dispose(): void {
        this._disposed = true;
        this.interceptors.length = 0;
    }

    private async sendAttempt<TResponse>(
        request: NetworkRequest<TResponse>,
        scope: LifetimeScope,
        requestId: number,
        attempt: number,
    ): Promise<RawHttpResponse> {
        const controller = new AbortController();
        const abortOwner = scope.defer(() => controller.abort());
        const timeout = this.time.delay(
            TimeDomain.Real,
            request.timeoutSeconds ?? 10,
            () => controller.abort(),
            scope,
        );

        let raw: RawHttpRequest = {
            method: request.method,
            url: resolveUrl(this._baseUrl, request.path),
            headers: {
                Accept: 'application/json',
                ...(request.body === undefined ? {} : { 'Content-Type': 'application/json' }),
                ...request.headers,
            },
            body: request.body === undefined ? undefined : JSON.stringify(request.body),
        };
        for (const interceptor of this.interceptors) {
            raw = await interceptor.beforeSend?.(raw) ?? raw;
        }

        const startedAt = monotonicNow();
        try {
            let response = await this.transport.send(raw, controller.signal);
            for (const interceptor of this.interceptors) {
                response = await interceptor.afterReceive?.(response) ?? response;
            }
            this.logger.debug('HTTP request completed.', {
                requestId,
                attempt,
                method: raw.method,
                status: response.status,
                durationMs: monotonicNow() - startedAt,
            });
            return response;
        } finally {
            timeout.dispose();
            abortOwner.dispose();
        }
    }

    private shouldRetry(error: unknown): boolean {
        if (error instanceof HttpError) {
            return error.status === 429 || error.status >= 500;
        }
        return true;
    }

    private wait(seconds: number, scope: LifetimeScope): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            let settled = false;
            const timer = this.time.delay(TimeDomain.Real, seconds, () => {
                settled = true;
                resolve();
            }, scope);
            scope.defer(() => {
                if (!settled) {
                    timer.dispose();
                    reject(new Error('Network retry cancelled.'));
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

function monotonicNow(): number {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
}
