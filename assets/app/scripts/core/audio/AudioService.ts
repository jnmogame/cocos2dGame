import {
    AudioClip,
    AudioSource,
    Node,
} from 'cc';
import { AssetKey, IAssetService } from '../assets/AssetTypes';
import { IDisposable } from '../lifecycle/Disposable';
import { LifetimeScope } from '../lifecycle/LifetimeScope';
import { Logger } from '../logging/Logger';

export enum AudioChannel {
    Music = 'music',
    Effect = 'effect',
    Voice = 'voice',
}

export interface AudioPlayOptions {
    readonly volume?: number;
    readonly loop?: boolean;
}

export interface AudioPlayback extends IDisposable {
    readonly channel: AudioChannel;
    readonly playing: boolean;
    pause(): void;
    resume(): void;
    stop(): void;
}

export interface AudioServiceStats {
    readonly musicPlaying: boolean;
    readonly effectVoices: number;
    readonly voiceVoices: number;
    readonly pendingEffectVoices: number;
    readonly pendingVoiceVoices: number;
}

export class AudioVoiceLimitError extends Error {
    public constructor(channel: AudioChannel, limit: number) {
        super(`Audio channel "${channel}" reached its ${limit}-voice limit.`);
        this.name = 'AudioVoiceLimitError';
    }
}

export class AudioSupersededError extends Error {
    public constructor() {
        super('Music playback request was superseded by a newer request.');
        this.name = 'AudioSupersededError';
    }
}

interface PlaybackRecord {
    readonly playback: ManagedAudioPlayback;
    readonly source: AudioSource;
    readonly scope: LifetimeScope;
    readonly localVolume: number;
}

class ManagedAudioPlayback implements AudioPlayback {
    private _disposed = false;

    public constructor(
        public readonly channel: AudioChannel,
        private readonly source: AudioSource,
        private readonly stopAction: () => void,
    ) {}

    public get disposed(): boolean {
        return this._disposed;
    }

    public get playing(): boolean {
        return !this._disposed && this.source.playing;
    }

    public pause(): void {
        if (!this._disposed) {
            this.source.pause();
        }
    }

    public resume(): void {
        if (!this._disposed) {
            this.source.play();
        }
    }

    public stop(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.stopAction();
    }

    public dispose(): void {
        this.stop();
    }
}

export class AudioService implements IDisposable {
    private readonly scope: LifetimeScope;
    private readonly volumes = new Map<AudioChannel, number>([
        [AudioChannel.Music, 1],
        [AudioChannel.Effect, 1],
        [AudioChannel.Voice, 1],
    ]);
    private readonly effects: PlaybackRecord[] = [];
    private readonly voices: PlaybackRecord[] = [];
    private readonly pausedByService = new Set<ManagedAudioPlayback>();
    private music?: PlaybackRecord;
    private masterVolume = 1;
    private _disposed = false;
    private pendingEffectVoices = 0;
    private pendingVoiceVoices = 0;
    private musicRequestSequence = 0;

    public constructor(
        private readonly root: Node,
        private readonly assets: IAssetService,
        appScope: LifetimeScope,
        private readonly logger: Logger,
        private maxEffectVoices = 16,
        private maxVoiceVoices = 4,
    ) {
        this.maxEffectVoices = normalizeVoiceLimit(
            maxEffectVoices,
            'Effect voice limit',
        );
        this.maxVoiceVoices = normalizeVoiceLimit(
            maxVoiceVoices,
            'Voice voice limit',
        );
        this.scope = appScope.createChild('audio');
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public setMasterVolume(value: number): void {
        this.masterVolume = normalizeVolume(value);
        this.refreshVolumes();
    }

    public setChannelVolume(channel: AudioChannel, value: number): void {
        this.volumes.set(channel, normalizeVolume(value));
        this.refreshVolumes();
    }

    public setMaxEffectVoices(value: number): void {
        this.maxEffectVoices = normalizeVoiceLimit(
            value,
            'Effect voice limit',
        );
        while (this.effects.length > this.maxEffectVoices) {
            this.effects[0]?.playback.stop();
        }
    }

    public setMaxVoiceVoices(value: number): void {
        this.maxVoiceVoices = normalizeVoiceLimit(
            value,
            'Voice voice limit',
        );
        while (this.voices.length > this.maxVoiceVoices) {
            this.voices[0]?.playback.stop();
        }
    }

    public stats(): AudioServiceStats {
        return {
            musicPlaying: this.music?.playback.playing ?? false,
            effectVoices: this.effects.length,
            voiceVoices: this.voices.length,
            pendingEffectVoices: this.pendingEffectVoices,
            pendingVoiceVoices: this.pendingVoiceVoices,
        };
    }

    public async playMusic(
        key: AssetKey<AudioClip>,
        ownerScope: LifetimeScope,
        options: AudioPlayOptions = {},
    ): Promise<AudioPlayback> {
        this.assertActive();
        const requestSequence = ++this.musicRequestSequence;
        const next = await this.createPlayback(
            key,
            AudioChannel.Music,
            ownerScope,
            { ...options, loop: options.loop ?? true },
        );
        if (requestSequence !== this.musicRequestSequence) {
            next.playback.stop();
            throw new AudioSupersededError();
        }
        this.music?.playback.stop();
        this.music = next;
        next.source.play();
        return next.playback;
    }

    public async playEffect(
        key: AssetKey<AudioClip>,
        ownerScope: LifetimeScope,
        options: AudioPlayOptions = {},
    ): Promise<AudioPlayback> {
        this.assertActive();
        while (this.effects.length >= this.maxEffectVoices) {
            this.effects[0]?.playback.stop();
        }
        if (this.effects.length + this.pendingEffectVoices
            >= this.maxEffectVoices) {
            throw new AudioVoiceLimitError(
                AudioChannel.Effect,
                this.maxEffectVoices,
            );
        }
        this.pendingEffectVoices += 1;
        try {
            const record = await this.createPlayback(
                key,
                AudioChannel.Effect,
                ownerScope,
                options,
            );
            while (this.effects.length >= this.maxEffectVoices) {
                this.effects[0]?.playback.stop();
            }
            this.effects.push(record);
            record.source.play();
            return record.playback;
        } finally {
            this.pendingEffectVoices = Math.max(
                0,
                this.pendingEffectVoices - 1,
            );
        }
    }

    public async playVoice(
        key: AssetKey<AudioClip>,
        ownerScope: LifetimeScope,
        options: AudioPlayOptions = {},
    ): Promise<AudioPlayback> {
        this.assertActive();
        while (this.voices.length >= this.maxVoiceVoices) {
            this.voices[0]?.playback.stop();
        }
        if (this.voices.length + this.pendingVoiceVoices
            >= this.maxVoiceVoices) {
            throw new AudioVoiceLimitError(
                AudioChannel.Voice,
                this.maxVoiceVoices,
            );
        }
        this.pendingVoiceVoices += 1;
        try {
            const record = await this.createPlayback(
                key,
                AudioChannel.Voice,
                ownerScope,
                options,
            );
            while (this.voices.length >= this.maxVoiceVoices) {
                this.voices[0]?.playback.stop();
            }
            this.voices.push(record);
            record.source.play();
            return record.playback;
        } finally {
            this.pendingVoiceVoices = Math.max(
                0,
                this.pendingVoiceVoices - 1,
            );
        }
    }

    public stopMusic(): void {
        this.musicRequestSequence += 1;
        this.music?.playback.stop();
        this.music = undefined;
    }

    public pauseAll(): void {
        this.pauseRecord(this.music);
        for (const effect of this.effects) {
            this.pauseRecord(effect);
        }
        for (const voice of this.voices) {
            this.pauseRecord(voice);
        }
    }

    public resumeAll(): void {
        for (const playback of Array.from(this.pausedByService)) {
            if (!playback.disposed) {
                playback.resume();
            }
        }
        this.pausedByService.clear();
    }

    public dispose(): void {
        if (this._disposed) {
            return;
        }
        this._disposed = true;
        this.stopMusic();
        for (const effect of Array.from(this.effects)) {
            effect.playback.stop();
        }
        for (const voice of Array.from(this.voices)) {
            voice.playback.stop();
        }
        this.effects.length = 0;
        this.voices.length = 0;
        this.pendingEffectVoices = 0;
        this.pendingVoiceVoices = 0;
        this.pausedByService.clear();
        this.scope.dispose();
        if (this.root.isValid) {
            this.root.destroyAllChildren();
        }
    }

    private async createPlayback(
        key: AssetKey<AudioClip>,
        channel: AudioChannel,
        ownerScope: LifetimeScope,
        options: AudioPlayOptions,
    ): Promise<PlaybackRecord> {
        const playbackScope = this.scope.createChild(`${channel}:${key.path}`);
        try {
            const clip = await this.assets.acquire(key, playbackScope);
            if (ownerScope.disposed) {
                playbackScope.dispose();
                throw new Error(`Audio owner for "${key.path}" is disposed.`);
            }

            const node = new Node(`Audio:${channel}:${key.path}`);
            node.setParent(this.root);
            const source = node.addComponent(AudioSource);
            source.clip = clip.asset;
            source.loop = options.loop ?? false;
            source.volume = this.effectiveVolume(
                channel,
                normalizeVolume(options.volume ?? 1),
            );
            playbackScope.defer(() => {
                source.stop();
                if (node.isValid) {
                    node.destroy();
                }
            });

            let record: PlaybackRecord;
            const playback = new ManagedAudioPlayback(channel, source, () => {
                source.stop();
                node.off(AudioSource.EventType.ENDED, playback.stop, playback);
                this.removeRecord(record);
                playbackScope.dispose();
            });
            record = {
                playback,
                source,
                scope: playbackScope,
                localVolume: normalizeVolume(options.volume ?? 1),
            };
            node.on(AudioSource.EventType.ENDED, playback.stop, playback);
            ownerScope.own(playback);
            return record;
        } catch (error: unknown) {
            playbackScope.dispose();
            this.logger.error('Failed to create audio playback.', error, {
                channel,
                asset: key.path,
            });
            throw error;
        }
    }

    private removeRecord(record: PlaybackRecord): void {
        this.pausedByService.delete(record.playback);
        if (this.music === record) {
            this.music = undefined;
        }
        const index = this.effects.indexOf(record);
        if (index >= 0) {
            this.effects.splice(index, 1);
        }
        const voiceIndex = this.voices.indexOf(record);
        if (voiceIndex >= 0) {
            this.voices.splice(voiceIndex, 1);
        }
    }

    private pauseRecord(record?: PlaybackRecord): void {
        if (!record?.playback.playing) {
            return;
        }
        this.pausedByService.add(record.playback);
        record.playback.pause();
    }

    private refreshVolumes(): void {
        if (this.music) {
            this.music.source.volume = this.effectiveVolume(
                AudioChannel.Music,
                this.music.localVolume,
            );
        }
        for (const effect of this.effects) {
            effect.source.volume = this.effectiveVolume(
                AudioChannel.Effect,
                effect.localVolume,
            );
        }
        for (const voice of this.voices) {
            voice.source.volume = this.effectiveVolume(
                AudioChannel.Voice,
                voice.localVolume,
            );
        }
    }

    private effectiveVolume(channel: AudioChannel, localVolume: number): number {
        return clamp01(
            this.masterVolume
            * (this.volumes.get(channel) ?? 1)
            * clamp01(localVolume),
        );
    }

    private assertActive(): void {
        if (this._disposed) {
            throw new Error('AudioService is disposed.');
        }
    }
}

function clamp01(value: number): number {
    return Math.min(1, Math.max(0, value));
}

function normalizeVolume(value: number): number {
    if (!Number.isFinite(value)) {
        throw new Error('Audio volume must be a finite number.');
    }
    return clamp01(value);
}

function normalizeVoiceLimit(value: number, label: string): number {
    if (!Number.isInteger(value) || value < 1 || value > 128) {
        throw new Error(`${label} must be an integer between 1 and 128.`);
    }
    return value;
}
