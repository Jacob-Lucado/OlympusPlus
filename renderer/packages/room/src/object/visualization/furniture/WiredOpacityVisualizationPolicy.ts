import { AlphaTolerance } from '@volt/api';

export const normalizeOpacityMultiplier = (value: number, fallback = 1): number =>
{
    if(!Number.isFinite(value)) return fallback;

    return Math.max(0, Math.min(1, value));
};

export const composeFurnitureAlphaMultiplier = (baseMultiplier: number, wiredMultiplier: number, hidden: boolean = false): number =>
{
    if(hidden) return 0;

    return normalizeOpacityMultiplier(baseMultiplier) * normalizeOpacityMultiplier(wiredMultiplier);
};

export const furnitureAlphaTolerance = (layerIgnoresMouse: boolean, wiredClickThrough: boolean): number =>
{
    return (layerIgnoresMouse || wiredClickThrough)
        ? AlphaTolerance.MATCH_NOTHING
        : AlphaTolerance.MATCH_OPAQUE_PIXELS;
};

// A furni's own opacity, set in the furni editor as a percentage. Missing or invalid means fully visible.
export const applyCustomAlpha = (percent: number): number =>
{
    if(isNaN(percent) || (percent === null) || (percent === undefined)) return 1;

    return Math.max(0, Math.min(100, percent)) / 100;
};
