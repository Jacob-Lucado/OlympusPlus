import { TextureSource } from 'pixi.js';

export type DprScaleMode = 'nearest' | 'linear';

/** 'auto' = nearest only when the canvas resolution is an integer, linear otherwise. */
export type DprScaleModeSetting = DprScaleMode | 'auto';

export type DprResolutionMode = 'ceil' | 'device' | 'floor' | number;

let resolutionMode: DprResolutionMode = 'ceil';

let scaleModeSetting: DprScaleModeSetting = 'nearest';

export const SetDesiredScaleMode = (mode: DprScaleModeSetting): void =>
{
    scaleModeSetting = mode;
};

export const GetDesiredScaleModeSetting = (): DprScaleModeSetting => scaleModeSetting;

/**
 * Texture bindings inside the callback sample linear whatever the setting is.
 * Used for one-off render-to-texture work that needs averaging (a 2x2 box
 * filter is exactly linear at half scale); the next bind restores the setting.
 */
let linearScaleModeDepth = 0;

export const WithLinearScaleMode = <T>(work: () => T): T =>
{
    linearScaleModeDepth++;

    try
    {
        return work();
    }
    finally
    {
        linearScaleModeDepth--;
    }
};

export const IsLinearScaleModeForced = (): boolean => linearScaleModeDepth > 0;

export const GetDesiredScaleMode = (): DprScaleMode =>
{
    if(linearScaleModeDepth > 0) return 'linear';

    if(scaleModeSetting !== 'auto') return scaleModeSetting;

    return Number.isInteger(GetDesiredResolution()) ? 'nearest' : 'linear';
};

export const SetDesiredResolutionMode = (mode: DprResolutionMode): void =>
{
    resolutionMode = mode;
};

export const GetDesiredResolutionMode = (): DprResolutionMode => resolutionMode;

/**
 * Images the UI lifts off the renderer (avatar heads, furni icons, previews)
 * are drawn once and then scaled by CSS (`image-rendering: pixelated` almost
 * everywhere). ceil(dpr) matches what the renderer produced when its own
 * resolution was still ceil(dpr), the look that was accepted; floor(dpr) was
 * tried on 09-13 and read as blurrier.
 */
export const GetDesiredImageResolution = (): number => Math.max(1, Math.ceil(window.devicePixelRatio || 1));

export const GetDesiredResolution = (): number =>
{
    const dpr = window.devicePixelRatio || 1;

    if(typeof resolutionMode === 'number') return Math.max(0.5, resolutionMode);

    switch(resolutionMode)
    {
        case 'device':
            return Math.max(1, dpr);
        case 'floor':
            return Math.max(1, Math.floor(dpr));
        default:
            return Math.max(1, Math.ceil(dpr));
    }
};

export const StartDprRenderingModeWatcher = (): void =>
{
    if(typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    TextureSource.defaultOptions.scaleMode = GetDesiredScaleMode();

    const watch = (): void =>
    {
        const media = window.matchMedia(`(resolution: ${ window.devicePixelRatio }dppx)`);

        const onChange = (): void =>
        {
            media.removeEventListener('change', onChange);

            window.dispatchEvent(new Event('resize'));

            watch();
        };

        media.addEventListener('change', onChange);
    };

    watch();
};
