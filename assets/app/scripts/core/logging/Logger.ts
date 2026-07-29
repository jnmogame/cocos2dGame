import { IDisposable } from '../lifecycle/Disposable';

export enum LogLevel {
    Debug = 10,
    Info = 20,
    Warn = 30,
    Error = 40,
    Silent = 100,
}

export interface LogEntry {
    readonly timestamp: number;
    readonly level: LogLevel;
    readonly message: string;
    readonly context: Readonly<Record<string, unknown>>;
    readonly error?: unknown;
}

export interface LogSink {
    write(entry: LogEntry): void;
}

interface LoggerRuntime {
    readonly sinks: readonly LogSink[];
    readonly minimumLevel: LogLevel;
    disposed: boolean;
}

export class ConsoleLogSink implements LogSink {
    public write(entry: LogEntry): void {
        const prefix = `[${new Date(entry.timestamp).toISOString()}]`;
        const args: unknown[] = [prefix, entry.message, entry.context];
        if (entry.error !== undefined) {
            args.push(entry.error);
        }
        if (entry.level >= LogLevel.Error) {
            console.error(...args);
        } else if (entry.level >= LogLevel.Warn) {
            console.warn(...args);
        } else if (entry.level >= LogLevel.Info) {
            console.info(...args);
        } else {
            console.debug(...args);
        }
    }
}

export class RingBufferLogSink implements LogSink {
    private readonly entries: LogEntry[] = [];

    public constructor(private readonly capacity = 200) {
        if (!Number.isInteger(capacity) || capacity < 1 || capacity > 10_000) {
            throw new Error(
                'Log ring-buffer capacity must be an integer between 1 and 10000.',
            );
        }
    }

    public write(entry: LogEntry): void {
        this.entries.push(entry);
        if (this.entries.length > this.capacity) {
            this.entries.shift();
        }
    }

    public snapshot(): readonly LogEntry[] {
        return this.entries.slice();
    }
}

export class Logger implements IDisposable {
    private _disposed = false;
    private readonly runtime: LoggerRuntime;

    public constructor(
        sinks: readonly LogSink[],
        minimumLevel = LogLevel.Info,
        private readonly baseContext: Readonly<Record<string, unknown>> = {},
        runtime?: LoggerRuntime,
        private readonly ownsRuntime = true,
    ) {
        this.runtime = runtime ?? {
            sinks: sinks.slice(),
            minimumLevel,
            disposed: false,
        };
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public child(context: Readonly<Record<string, unknown>>): Logger {
        return new Logger(
            [],
            this.runtime.minimumLevel,
            { ...this.baseContext, ...context },
            this.runtime,
            false,
        );
    }

    public debug(message: string, context: Readonly<Record<string, unknown>> = {}): void {
        this.write(LogLevel.Debug, message, context);
    }

    public info(message: string, context: Readonly<Record<string, unknown>> = {}): void {
        this.write(LogLevel.Info, message, context);
    }

    public warn(message: string, context: Readonly<Record<string, unknown>> = {}): void {
        this.write(LogLevel.Warn, message, context);
    }

    public error(
        message: string,
        error?: unknown,
        context: Readonly<Record<string, unknown>> = {},
    ): void {
        this.write(LogLevel.Error, message, context, error);
    }

    public dispose(): void {
        this._disposed = true;
        if (this.ownsRuntime) {
            this.runtime.disposed = true;
        }
    }

    private write(
        level: LogLevel,
        message: string,
        context: Readonly<Record<string, unknown>>,
        error?: unknown,
    ): void {
        if (this._disposed
            || this.runtime.disposed
            || level < this.runtime.minimumLevel) {
            return;
        }
        const entry: LogEntry = {
            timestamp: Date.now(),
            level,
            message,
            context: { ...this.baseContext, ...context },
            error,
        };
        for (const sink of this.runtime.sinks) {
            try {
                sink.write(entry);
            } catch (sinkError: unknown) {
                try {
                    console.error('Log sink failed.', sinkError);
                } catch {
                    // Logging must never take down the game loop.
                }
            }
        }
    }
}
