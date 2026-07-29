import { JsonAsset } from 'cc';
import { assetKey } from '../core/assets/AssetTypes';
import {
    ConfigTable,
    decodeTable,
    defineConfig,
} from '../core/config/ConfigService';
import { SaveSlot } from '../core/save/SaveService';
import type { ScreenAdaptationSettings } from '../core/screen/ScreenAdapter';

/**
 * Matches the FairyGUI project's 720 x 1280 portrait design canvas.
 * The adapter expands the shorter axis on devices with a different aspect
 * ratio, so this whole design rectangle remains visible without distortion.
 */
export const GAME_SCREEN: ScreenAdaptationSettings = Object.freeze({
    designWidth: 720,
    designHeight: 1280,
    symmetricSafeArea: false,
});

export interface GameSettings {
    readonly title: string;
    readonly apiBaseUrl: string;
    readonly initialCoins: number;
    readonly maxEffectVoices: number;
}

export interface ItemConfig {
    readonly id: number;
    readonly name: string;
    readonly price: number;
}

export const GAME_SETTINGS = defineConfig(
    'game-settings',
    assetKey('common', 'config/game-settings', JsonAsset),
    decodeGameSettings,
);

export const ITEM_TABLE = defineConfig<ConfigTable<number, ItemConfig>>(
    'items',
    assetKey('common', 'config/items', JsonAsset),
    (value) => decodeTable(
        value,
        (row) => row.id,
        decodeItem,
    ),
);

export interface PlayerProfile {
    displayName: string;
    lobbyVisits: number;
    coins: number;
    audio: {
        master: number;
        music: number;
        effect: number;
    };
}

export const PLAYER_PROFILE: SaveSlot<PlayerProfile> = {
    id: 'player-profile',
    version: 2,
    createDefault: () => ({
        displayName: 'Player',
        lobbyVisits: 0,
        coins: 1000,
        audio: {
            master: 1,
            music: 0.8,
            effect: 1,
        },
    }),
    validate: decodePlayerProfile,
    migrations: [
        {
            from: 1,
            to: 2,
            migrate: (oldValue) => {
                const old = requireRecord(oldValue, 'player-profile v1');
                return {
                    ...old,
                    audio: {
                        master: 1,
                        music: 0.8,
                        effect: 1,
                    },
                };
            },
        },
    ],
};

function decodeGameSettings(value: unknown): GameSettings {
    const record = requireRecord(value, 'game-settings');
    return {
        title: requireString(record.title, 'game-settings.title'),
        apiBaseUrl: requireString(record.apiBaseUrl, 'game-settings.apiBaseUrl'),
        initialCoins: requireNumber(record.initialCoins, 'game-settings.initialCoins'),
        maxEffectVoices: requireNumber(
            record.maxEffectVoices,
            'game-settings.maxEffectVoices',
        ),
    };
}

function decodeItem(value: unknown, index: number): ItemConfig {
    const record = requireRecord(value, `items[${index}]`);
    return {
        id: requireNumber(record.id, `items[${index}].id`),
        name: requireString(record.name, `items[${index}].name`),
        price: requireNumber(record.price, `items[${index}].price`),
    };
}

function decodePlayerProfile(value: unknown): PlayerProfile {
    const record = requireRecord(value, 'player-profile');
    const audio = requireRecord(record.audio, 'player-profile.audio');
    return {
        displayName: requireString(record.displayName, 'player-profile.displayName'),
        lobbyVisits: requireNumber(record.lobbyVisits, 'player-profile.lobbyVisits'),
        coins: requireNumber(record.coins, 'player-profile.coins'),
        audio: {
            master: requireUnit(audio.master, 'player-profile.audio.master'),
            music: requireUnit(audio.music, 'player-profile.audio.music'),
            effect: requireUnit(audio.effect, 'player-profile.audio.effect'),
        },
    };
}

function requireRecord(value: unknown, path: string): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new Error(`${path} must be an object.`);
    }
    return value as Record<string, unknown>;
}

function requireString(value: unknown, path: string): string {
    if (typeof value !== 'string') {
        throw new Error(`${path} must be a string.`);
    }
    return value;
}

function requireNumber(value: unknown, path: string): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new Error(`${path} must be a finite number.`);
    }
    return value;
}

function requireUnit(value: unknown, path: string): number {
    const number = requireNumber(value, path);
    if (number < 0 || number > 1) {
        throw new Error(`${path} must be between 0 and 1.`);
    }
    return number;
}
