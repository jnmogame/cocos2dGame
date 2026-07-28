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
    private music?: PlaybackRecord;
    private masterVolume = 1;
    private _disposed = false;

    public constructor(
        private readonly root: Node,
        private readonly assets: IAssetService,
        appScope: LifetimeScope,
        private readonly logger: Logger,
        private maxEffectVoices = 16,
    ) {
        this.scope = appScope.createChild('audio');
    }

    public get disposed(): boolean {
        return this._disposed;
    }

    public setMasterVolume(value: number): void {
        this.masterVolume = clamp01(value);
        this.refreshVolumes();
    }

    public setChannelVolume(channel: AudioChannel, value: number): void {
        this.volumes.set(channel, clamp01(value));
        this.refreshVolumes();
    }

    public setMaxEffectVoices(value: number): void {
        this.maxEffectVoices = Math.max(1, Math.floor(value));
        while (this.effects.length > this.maxEffectVoices) {
            this.effects[0]?.playback.stop();
        }
    }

    public stats(): AudioServiceStats {
        return {
            musicPlaying: this.music?.playback.playing ?? false,
            effectVoices: this.effects.length,
            voiceVoices: this.voices.length,
        };
    }

    public async playMusic(
        key: AssetKey<AudioClip>,
        ownerScope: LifetimeScope,
        options: AudioPlayOptions = {},
    ): Promise<AudioPlayback> {
        this.assertActive();
        const next = await this.createPlayback(
            key,
            AudioChannel.Music,
            ownerScope,
            { ...options, loop: options.loop ?? true },
        );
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
        const record = await this.createPlayback(
            key,
            AudioChannel.Effect,
            ownerScope,
            options,
        );
        this.effects.push(record);
        record.source.play();
        return record.playback;
    }

    public async playVoice(
        key: AssetKey<AudioClip>,
        ownerScope: LifetimeScope,
        options: AudioPlayOptions = {},
    ): Promise<AudioPlayback> {
        this.assertActive();
        const record = await this.createPlayback(
            key,
            AudioChannel.Voice,
            ownerScope,
            options,
        );
        this.voices.push(record);
        record.source.play();
        return record.playback;
    }

    public stopMusic(): void {
        this.music?.playback.stop();
        this.music = undefined;
    }

    public pauseAll(): void {
        this.music?.playback.pause();
        for (const effect of this.effects) {
            effect.playback.pause();
        }
        for (const voice of this.voices) {
            voice.playback.pause();
        }
    }

    public resumeAll(): void {
        this.music?.playback.resume();
        for (const effect of this.effects) {
            effect.playback.resume();
        }
        for (const voice of this.voices) {
            voice.playback.resume();
        }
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
            source.volume = this.effectiveVolume(channel, options.volume ?? 1);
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
                localVolume: options.volume ?? 1,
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
