import { LogLevel } from '../logging/Logger';

export type RuntimeEnvironment = 'development' | 'staging' | 'production';

export interface RuntimeConfig {
    readonly applicationId: string;
    readonly environment: RuntimeEnvironment;
    readonly network: {
        readonly baseUrl: string;
        readonly defaultTimeoutSeconds: number;
        readonly maxRetries: number;
        readonly maxBackoffSeconds: number;
    };
    readonly logging: {
        readonly minimumLevel: LogLevel;
        readonly ringBufferCapacity: number;
    };
    readonly persistence: {
        readonly namespace: string;
    };
    readonly performance: {
        readonly sampleWindow: number;
        readonly slowFrameMs: number;
    };
    readonly audio: {
        readonly maxEffectVoices: number;
        readonly maxVoiceVoices: number;
    };
}

/**
 * Validates and freezes the deployment-specific values consumed by the
 * composition root. Runtime code receives one immutable configuration instead
 * of reading environment variables or build flags throughout the project.
 */
export function defineRuntimeConfig(
    config: RuntimeConfig,
): Readonly<RuntimeConfig> {
    requireIdentifier(config.applicationId, 'Application id');
    requireIdentifier(config.persistence.namespace, 'Save namespace');
    if (config.environment !== 'development'
        && config.environment !== 'staging'
        && config.environment !== 'production') {
        throw new Error(`Unknown runtime environment "${config.environment}".`);
    }
    if (config.network.baseUrl
        && !/^https?:\/\//i.test(config.network.baseUrl)) {
        throw new Error(
            'Network base URL must be empty or an absolute HTTP(S) URL.',
        );
    }
    finiteInRange(
        config.network.defaultTimeoutSeconds,
        0.001,
        300,
        'Default HTTP timeout',
    );
    integerInRange(config.network.maxRetries, 0, 10, 'Maximum HTTP retries');
    finiteInRange(
        config.network.maxBackoffSeconds,
        0.01,
        60,
        'Maximum HTTP retry backoff',
    );
    if (config.logging.minimumLevel !== LogLevel.Debug
        && config.logging.minimumLevel !== LogLevel.Info
        && config.logging.minimumLevel !== LogLevel.Warn
        && config.logging.minimumLevel !== LogLevel.Error
        && config.logging.minimumLevel !== LogLevel.Silent) {
        throw new Error('Logging minimum level is invalid.');
    }
    integerInRange(
        config.logging.ringBufferCapacity,
        1,
        10_000,
        'Log ring-buffer capacity',
    );
    integerInRange(
        config.performance.sampleWindow,
        1,
        3_600,
        'Performance sample window',
    );
    finiteInRange(
        config.performance.slowFrameMs,
        1,
        10_000,
        'Slow-frame threshold',
    );
    integerInRange(
        config.audio.maxEffectVoices,
        1,
        128,
        'Effect voice limit',
    );
    integerInRange(
        config.audio.maxVoiceVoices,
        1,
        128,
        'Voice voice limit',
    );

    return Object.freeze({
        ...config,
        network: Object.freeze({ ...config.network }),
        logging: Object.freeze({ ...config.logging }),
        persistence: Object.freeze({ ...config.persistence }),
        performance: Object.freeze({ ...config.performance }),
        audio: Object.freeze({ ...config.audio }),
    });
}

function requireIdentifier(value: string, label: string): void {
    if (!/^[a-z0-9][a-z0-9._-]{2,127}$/i.test(value)) {
        throw new Error(
            `${label} must contain 3-128 letters, digits, dots, dashes or underscores.`,
        );
    }
}

function finiteInRange(
    value: number,
    minimum: number,
    maximum: number,
    label: string,
): void {
    if (!Number.isFinite(value) || value < minimum || value > maximum) {
        throw new Error(`${label} must be between ${minimum} and ${maximum}.`);
    }
}

function integerInRange(
    value: number,
    minimum: number,
    maximum: number,
    label: string,
): void {
    if (!Number.isInteger(value) || value < minimum || value > maximum) {
        throw new Error(
            `${label} must be an integer between ${minimum} and ${maximum}.`,
        );
    }
}
