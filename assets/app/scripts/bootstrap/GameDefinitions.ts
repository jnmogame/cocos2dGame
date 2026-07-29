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
