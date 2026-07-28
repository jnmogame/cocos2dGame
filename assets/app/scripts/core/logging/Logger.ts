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

    public constructor(private readonly capacity = 200) {}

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

    public constructor(
        private readonly sinks: readonly LogSink[],
        private readonly minimumLevel = LogLevel.Info,
        private readonly baseContext: Readonly<Record<string, unknown>> = {},
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public child(context: Readonly<Record<string, unknown>>): Logger {
        return new Logger(
            this.sinks,
            this.minimumLevel,
            { ...this.baseContext, ...context },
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
    }

    private write(
        level: LogLevel,
        message: string,
        context: Readonly<Record<string, unknown>>,
        error?: unknown,
    ): void {
        if (this._disposed || level < this.minimumLevel) {
            return;
        }
        const entry: LogEntry = {
            timestamp: Date.now(),
            level,
            message,
            context: { ...this.baseContext, ...context },
            error,
        };
        for (const sink of this.sinks) {
            sink.write(entry);
        }
    }
}
