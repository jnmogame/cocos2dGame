import { defineRuntimeConfig } from '../core/config/RuntimeConfig';
import { LogLevel } from '../core/logging/Logger';
import type { ScreenAdaptationSettings } from '../core/screen/ScreenAdapter';

/**
 * Default portrait design canvas for the empty project template.
 * Change these values once when the game establishes its target orientation
 * and design resolution. The screen adapter keeps the design rectangle visible
 * and exposes additional logical space on devices with a different aspect ratio.
 */
export const GAME_SCREEN: ScreenAdaptationSettings = Object.freeze({
    designWidth: 720,
    designHeight: 1280,
    symmetricSafeArea: false,
});

/**
 * Deployment profile used by the application composition root.
 * Keep secrets out of this client-side file. Replace applicationId, namespace
 * and baseUrl before shipping a product derived from the template.
 */
export const GAME_RUNTIME = defineRuntimeConfig({
    applicationId: 'jnmogame.cocos.enterprise-game',
    environment: 'development',
    network: {
        baseUrl: '',
        defaultTimeoutSeconds: 10,
        maxRetries: 3,
        maxBackoffSeconds: 2,
    },
    logging: {
        minimumLevel: LogLevel.Debug,
        ringBufferCapacity: 500,
    },
    persistence: {
        namespace: 'jnmogame.cocos.enterprise-game',
    },
    performance: {
        sampleWindow: 120,
        slowFrameMs: 50,
    },
    audio: {
        maxEffectVoices: 16,
        maxVoiceVoices: 4,
    },
});
