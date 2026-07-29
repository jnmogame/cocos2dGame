import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';

export enum TimeDomain {
    Real = 'real',
    Game = 'game',
    UI = 'ui',
    Fixed = 'fixed',
    Server = 'server',
}

export interface TimerHandle extends IDisposable {
    readonly active: boolean;
    pause(): void;
    resume(): void;
}

interface ClockState {
    elapsed: number;
    paused: boolean;
    scale: number;
}

interface TimerState {
    domain: TimeDomain;
    remaining: number;
    interval: number;
    repeating: boolean;
    paused: boolean;
    callback: () => void;
    handle: TimerHandleImpl;
}

class TimerHandleImpl implements TimerHandle {
    private _disposed = false;

    public constructor(
        private readonly state: TimerState,
        private readonly cancel: () => void,
    ) {}

    public get active(): boolean {
        return !this._disposed && !this.state.paused;
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public pause(): void {
        if (!this._disposed) {
            this.state.paused = true;
        }
    }

    public resume(): void {
        if (!this._disposed) {
            this.state.paused = false;
        }
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.cancel();
    }
}

export interface TimeServiceOptions {
    readonly fixedStepSeconds?: number;
    readonly maxFixedStepsPerFrame?: number;
    readonly maxFrameDeltaSeconds?: number;
    readonly onCallbackError?: (error: unknown) => void;
}

/**
 * Central clock and timer owner. Game code advances it once from Bootstrap.
 * Business timers should never be attached directly to Components.
 */
export class TimeService implements IDisposable {
    private readonly clocks = new Map<TimeDomain, ClockState>();
    private readonly timers = new Set<TimerState>();
    private readonly fixedListeners = new Set<(deltaSeconds: number) => void>();
    private readonly fixedStepSeconds: number;
    private readonly maxFixedStepsPerFrame: number;
    private readonly maxFrameDeltaSeconds: number;
    private readonly onCallbackError: (error: unknown) => void;
    private _disposed = false;
    private fixedAccumulator = 0;
    private lastRealTimestampMs = this.monotonicNowMs();
    private serverOffsetSeconds = 0;

    public constructor(options: TimeServiceOptions = {}) {
        this.fixedStepSeconds = options.fixedStepSeconds ?? 1 / 60;
        this.maxFixedStepsPerFrame = options.maxFixedStepsPerFrame ?? 5;
        this.maxFrameDeltaSeconds = options.maxFrameDeltaSeconds ?? 0.25;
        this.onCallbackError = options.onCallbackError ?? ((error) => console.error(error));
        if (!Number.isFinite(this.fixedStepSeconds)
            || this.fixedStepSeconds <= 0
            || this.fixedStepSeconds > 1) {
            throw new Error(
                'Fixed timestep must be greater than 0 and at most 1 second.',
            );
        }
        if (!Number.isInteger(this.maxFixedStepsPerFrame)
            || this.maxFixedStepsPerFrame < 1
            || this.maxFixedStepsPerFrame > 120) {
            throw new Error(
                'Maximum fixed steps per frame must be an integer between 1 and 120.',
            );
        }
        if (!Number.isFinite(this.maxFrameDeltaSeconds)
            || this.maxFrameDeltaSeconds <= 0
            || this.maxFrameDeltaSeconds > 10) {
            throw new Error(
                'Maximum frame delta must be greater than 0 and at most 10 seconds.',
            );
        }

        this.clocks.set(TimeDomain.Real, this.createClock());
        this.clocks.set(TimeDomain.Game, this.createClock());
        this.clocks.set(TimeDomain.UI, this.createClock());
        this.clocks.set(TimeDomain.Fixed, this.createClock());
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public update(frameDeltaSeconds: number): void {
        if (this._disposed) {
            return;
        }
        if (!Number.isFinite(frameDeltaSeconds) || frameDeltaSeconds < 0) {
            this.reportCallbackError(
                new Error('Frame delta must be a finite non-negative number.'),
            );
            return;
        }

        const timestampMs = this.monotonicNowMs();
        const measuredRealDelta = Math.max(0, (timestampMs - this.lastRealTimestampMs) / 1000);
        this.lastRealTimestampMs = timestampMs;

        const frameDelta = Math.min(
            Math.max(0, frameDeltaSeconds),
            this.maxFrameDeltaSeconds,
        );
        const realDelta = Math.min(measuredRealDelta, this.maxFrameDeltaSeconds);

        this.advanceClock(TimeDomain.Real, realDelta);
        this.advanceClock(TimeDomain.UI, frameDelta);
        const gameDelta = this.advanceClock(TimeDomain.Game, frameDelta);

        this.fixedAccumulator += gameDelta;
        let fixedSteps = 0;
        while (
            this.fixedAccumulator >= this.fixedStepSeconds
            && fixedSteps < this.maxFixedStepsPerFrame
        ) {
            this.fixedAccumulator -= this.fixedStepSeconds;
            fixedSteps += 1;
            const fixedDelta = this.advanceClock(TimeDomain.Fixed, this.fixedStepSeconds);
            this.invokeFixedListeners(fixedDelta);
        }

        if (fixedSteps === this.maxFixedStepsPerFrame) {
            this.fixedAccumulator = Math.min(this.fixedAccumulator, this.fixedStepSeconds);
        }
    }

    public delay(
        domain: TimeDomain,
        seconds: number,
        callback: () => void,
        scope: LifetimeScope,
    ): TimerHandle {
        return this.createTimer(domain, seconds, false, callback, scope);
    }

    public repeat(
        domain: TimeDomain,
        intervalSeconds: number,
        callback: () => void,
        scope: LifetimeScope,
    ): TimerHandle {
        if (intervalSeconds <= 0) {
            throw new Error('Repeating timer interval must be greater than zero.');
        }
        return this.createTimer(domain, intervalSeconds, true, callback, scope);
    }

    public onFixedStep(
        callback: (deltaSeconds: number) => void,
        scope: LifetimeScope,
    ): IDisposable {
        this.assertActive();
        this.fixedListeners.add(callback);
        return scope.defer(() => this.fixedListeners.delete(callback));
    }

    public now(domain: TimeDomain): number {
        this.assertActive();
        if (domain === TimeDomain.Server) {
            return Date.now() / 1000 + this.serverOffsetSeconds;
        }
        return this.getClock(domain).elapsed;
    }

    public synchronizeServer(serverEpochSeconds: number): void {
        this.assertActive();
        if (!Number.isFinite(serverEpochSeconds)) {
            throw new Error('Server epoch must be a finite number.');
        }
        this.serverOffsetSeconds = serverEpochSeconds - Date.now() / 1000;
    }

    public setScale(domain: TimeDomain, scale: number): void {
        this.assertActive();
        if (domain === TimeDomain.Real || domain === TimeDomain.Server) {
            throw new Error(`${domain} clock cannot be scaled.`);
        }
        if (!Number.isFinite(scale) || scale < 0) {
            throw new Error('Time scale must be a finite non-negative number.');
        }
        this.getClock(domain).scale = scale;
    }

    public setPaused(domain: TimeDomain, paused: boolean): void {
        this.assertActive();
        if (domain === TimeDomain.Real || domain === TimeDomain.Server) {
            throw new Error(`${domain} clock cannot be paused.`);
        }
        this.getClock(domain).paused = paused;
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }

        this._disposed = true;
        for (const timer of Array.from(this.timers)) {
            timer.handle.dispose();
        }
        this.timers.clear();
        this.fixedListeners.clear();
    }

    private createTimer(
        domain: TimeDomain,
        seconds: number,
        repeating: boolean,
        callback: () => void,
        scope: LifetimeScope,
    ): TimerHandle {
        if (this._disposed) {
            throw new Error('TimeService is disposed.');
        }
        if (domain === TimeDomain.Server) {
            throw new Error('Use an absolute server deadline instead of a Server timer.');
        }
        if (!Number.isFinite(seconds) || seconds < 0) {
            throw new Error('Timer duration must be a finite non-negative number.');
        }

        const state = {
            domain,
            remaining: seconds,
            interval: seconds,
            repeating,
            paused: false,
            callback,
        } as TimerState;
        const handle = new TimerHandleImpl(state, () => this.timers.delete(state));
        state.handle = handle;
        this.timers.add(state);
        return scope.own(handle);
    }

    private advanceClock(domain: TimeDomain, rawDelta: number): number {
        const clock = this.getClock(domain);
        const delta = clock.paused ? 0 : rawDelta * clock.scale;
        clock.elapsed += delta;
        if (delta > 0) {
            this.advanceTimers(domain, delta);
        }
        return delta;
    }

    private advanceTimers(domain: TimeDomain, delta: number): void {
        for (const timer of Array.from(this.timers)) {
            if (timer.domain !== domain || timer.paused || timer.handle.disposed) {
                continue;
            }

            timer.remaining -= delta;
            let invocations = 0;
            while (timer.remaining <= 0 && !timer.handle.disposed && invocations < 4) {
                invocations += 1;
                if (!timer.repeating) {
                    timer.handle.dispose();
                } else {
                    timer.remaining += timer.interval;
                }
                this.invokeSafely(timer.callback);
            }

            if (timer.repeating && timer.remaining <= 0) {
                timer.remaining = timer.interval;
            }
        }
    }

    private invokeFixedListeners(deltaSeconds: number): void {
        for (const listener of Array.from(this.fixedListeners)) {
            this.invokeSafely(() => listener(deltaSeconds));
        }
    }

    private invokeSafely(callback: () => void): void {
        try {
            callback();
        } catch (error: unknown) {
            this.reportCallbackError(error);
        }
    }

    private reportCallbackError(error: unknown): void {
        try {
            this.onCallbackError(error);
        } catch (handlerError: unknown) {
            try {
                console.error('TimeService error handler failed.', handlerError);
            } catch {
                // The frame loop must continue.
            }
        }
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('TimeService is disposed.');
        }
    }

    private getClock(domain: TimeDomain): ClockState {
        const clock = this.clocks.get(domain);
        if (!clock) {
            throw new Error(`Clock "${domain}" is not frame-driven.`);
        }
        return clock;
    }

    private createClock(): ClockState {
        return {
            elapsed: 0,
            paused: false,
            scale: 1,
        };
    }

    private monotonicNowMs(): number {
        return typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
}
