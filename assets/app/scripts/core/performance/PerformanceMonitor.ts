import { IDisposable } from '../lifecycle/Disposable';
import { Logger } from '../logging/Logger';

export interface PerformanceSnapshot {
    readonly fps: number;
    readonly averageFrameMs: number;
    readonly worstFrameMs: number;
    readonly frames: number;
    readonly gauges: Readonly<Record<string, number>>;
    readonly timings: Readonly<Record<string, number>>;
}

export interface MeasureHandle extends IDisposable {
    end(): number;
}

class ManagedMeasure implements MeasureHandle {
    private _disposed = false;

    public constructor(
        private readonly startedAt: number,
        private readonly complete: (durationMs: number) => void,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public end(): number {
        if (this._disposed) {
            return 0;
        }
        this._disposed = true;
        const duration = monotonicNow() - this.startedAt;
        this.complete(duration);
        return duration;
    }

    public dispose(): void {
        this.end();
    }
}

export class PerformanceMonitor implements IDisposable {
    private readonly frameSamples: number[] = [];
    private readonly timingSamples = new Map<string, number[]>();
    private readonly gauges = new Map<string, () => number>();
    private _disposed = false;
    private warningCooldown = 0;
    private totalFrames = 0;

    public constructor(
        private readonly logger: Logger,
        private readonly sampleWindow = 120,
        private readonly slowFrameMs = 50,
    ) {
        if (!Number.isInteger(sampleWindow)
            || sampleWindow < 1
            || sampleWindow > 3_600) {
            throw new Error(
                'Performance sample window must be an integer between 1 and 3600.',
            );
        }
        if (!Number.isFinite(slowFrameMs)
            || slowFrameMs < 1
            || slowFrameMs > 10_000) {
            throw new Error(
                'Slow-frame threshold must be between 1 and 10000 milliseconds.',
            );
        }
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public update(deltaSeconds: number): void {
        if (this._disposed) {
            return;
        }
        const frameMs = deltaSeconds * 1000;
        this.totalFrames += 1;
        this.pushLimited(this.frameSamples, frameMs);
        this.warningCooldown = Math.max(0, this.warningCooldown - deltaSeconds);
        if (this.totalFrames > 30
            && frameMs >= this.slowFrameMs
            && this.warningCooldown === 0) {
            this.warningCooldown = 2;
            this.logger.warn('Slow frame detected.', { frameMs });
        }
    }

    public registerGauge(name: string, read: () => number): IDisposable {
        this.assertActive();
        if (!name.trim()) {
            throw new Error('Performance gauge name cannot be empty.');
        }
        if (this.gauges.has(name)) {
            throw new Error(`Performance gauge "${name}" is already registered.`);
        }
        this.gauges.set(name, read);
        let disposed = false;
        return {
            get disposed(): boolean {
                return disposed;
            },
            dispose: () => {
                if (!disposed) {
                    disposed = true;
                    this.gauges.delete(name);
                }
            },
        };
    }

    public begin(name: string): MeasureHandle {
        this.assertActive();
        if (!name.trim()) {
            throw new Error('Performance measure name cannot be empty.');
        }
        return new ManagedMeasure(monotonicNow(), (duration) => {
            if (this._disposed) {
                return;
            }
            const samples = this.timingSamples.get(name) ?? [];
            this.pushLimited(samples, duration);
            this.timingSamples.set(name, samples);
        });
    }

    public async measure<T>(name: string, operation: () => Promise<T>): Promise<T> {
        const handle = this.begin(name);
        try {
            return await operation();
        } finally {
            handle.end();
        }
    }

    public snapshot(): PerformanceSnapshot {
        const sum = this.frameSamples.reduce((total, value) => total + value, 0);
        const averageFrameMs = this.frameSamples.length > 0
            ? sum / this.frameSamples.length
            : 0;
        const timingAverages: Record<string, number> = {};
        for (const [name, values] of this.timingSamples) {
            timingAverages[name] = values.reduce((total, value) => total + value, 0)
                / Math.max(1, values.length);
        }
        const gaugeValues: Record<string, number> = {};
        for (const [name, read] of this.gauges) {
            try {
                gaugeValues[name] = read();
            } catch {
                gaugeValues[name] = Number.NaN;
            }
        }
        return {
            fps: averageFrameMs > 0 ? 1000 / averageFrameMs : 0,
            averageFrameMs,
            worstFrameMs: this.frameSamples.length > 0
                ? Math.max(...this.frameSamples)
                : 0,
            frames: this.totalFrames,
            gauges: gaugeValues,
            timings: timingAverages,
        };
    }

    public dispose(): void {
        this._disposed = true;
        this.frameSamples.length = 0;
        this.timingSamples.clear();
        this.gauges.clear();
    }

    private pushLimited(target: number[], value: number): void {
        target.push(value);
        if (target.length > this.sampleWindow) {
            target.shift();
        }
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('PerformanceMonitor is disposed.');
        }
    }
}

function monotonicNow(): number {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
}
