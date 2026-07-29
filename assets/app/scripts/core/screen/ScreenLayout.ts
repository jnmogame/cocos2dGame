export type ScreenFitPolicy = 'fixed-width' | 'fixed-height';
export type ScreenOrientation = 'portrait' | 'landscape';

export interface ScreenAdaptationSettings {
    readonly designWidth: number;
    readonly designHeight: number;
    /**
     * When true, Cocos expands the smaller safe-area inset to match the
     * larger inset on the opposite side.
     */
    readonly symmetricSafeArea?: boolean;
}

export interface ScreenRect {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}

export interface ScreenInsets {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
}

export interface ScreenSnapshot {
    readonly designWidth: number;
    readonly designHeight: number;
    readonly frameWidth: number;
    readonly frameHeight: number;
    readonly visibleWidth: number;
    readonly visibleHeight: number;
    readonly policy: ScreenFitPolicy;
    readonly orientation: ScreenOrientation;
    /**
     * Cocos coordinates: origin at the bottom-left of the visible viewport.
     */
    readonly safeArea: ScreenRect;
    /**
     * FairyGUI coordinates: origin at the top-left of the visible viewport.
     */
    readonly safeAreaTopLeft: ScreenRect;
    readonly safeInsets: ScreenInsets;
}

export interface ExpandedViewport {
    readonly width: number;
    readonly height: number;
}

/**
 * Chooses an expand-only policy: the complete design area is always visible
 * and extra logical space is exposed on the wider axis.
 */
export function chooseScreenFitPolicy(
    designWidth: number,
    designHeight: number,
    frameWidth: number,
    frameHeight: number,
): ScreenFitPolicy {
    assertPositiveSize(designWidth, designHeight, 'design resolution');
    assertPositiveSize(frameWidth, frameHeight, 'frame');
    const designAspect = designWidth / designHeight;
    const frameAspect = frameWidth / frameHeight;
    return frameAspect > designAspect ? 'fixed-height' : 'fixed-width';
}

/**
 * Pure counterpart of Cocos FIXED_WIDTH / FIXED_HEIGHT, useful for layout
 * calculations and platform-independent tests.
 */
export function calculateExpandedViewport(
    designWidth: number,
    designHeight: number,
    frameWidth: number,
    frameHeight: number,
): ExpandedViewport {
    const policy = chooseScreenFitPolicy(
        designWidth,
        designHeight,
        frameWidth,
        frameHeight,
    );
    const frameAspect = frameWidth / frameHeight;
    if (policy === 'fixed-height') {
        return Object.freeze({
            width: designHeight * frameAspect,
            height: designHeight,
        });
    }
    return Object.freeze({
        width: designWidth,
        height: designWidth / frameAspect,
    });
}

export function calculateSafeArea(
    visibleWidth: number,
    visibleHeight: number,
    source: ScreenRect,
): Pick<ScreenSnapshot, 'safeArea' | 'safeAreaTopLeft' | 'safeInsets'> {
    assertPositiveSize(visibleWidth, visibleHeight, 'visible viewport');
    const x = clamp(finiteOr(source.x, 0), 0, visibleWidth);
    const y = clamp(finiteOr(source.y, 0), 0, visibleHeight);
    const width = clamp(
        finiteOr(source.width, visibleWidth),
        0,
        visibleWidth - x,
    );
    const height = clamp(
        finiteOr(source.height, visibleHeight),
        0,
        visibleHeight - y,
    );
    const safeArea = Object.freeze({ x, y, width, height });
    const safeInsets = Object.freeze({
        top: Math.max(0, visibleHeight - y - height),
        right: Math.max(0, visibleWidth - x - width),
        bottom: y,
        left: x,
    });
    const safeAreaTopLeft = Object.freeze({
        x,
        y: safeInsets.top,
        width,
        height,
    });
    return Object.freeze({
        safeArea,
        safeAreaTopLeft,
        safeInsets,
    });
}

function assertPositiveSize(
    width: number,
    height: number,
    label: string,
): void {
    if (!Number.isFinite(width) || width <= 0
        || !Number.isFinite(height) || height <= 0) {
        throw new Error(`${label} must have finite positive dimensions.`);
    }
}

function finiteOr(value: number, fallback: number): number {
    return Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, minimum: number, maximum: number): number {
    return Math.min(Math.max(value, minimum), maximum);
}
