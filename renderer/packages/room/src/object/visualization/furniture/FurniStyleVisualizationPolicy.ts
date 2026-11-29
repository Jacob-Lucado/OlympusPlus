/* Builders Tool per-furni style (scale %, tile offset %, tint), applied on top of the asset data. */

export interface IFurniSpriteStyle
{
    scale: number;
    offsetX: number;
    offsetY: number;
    tint: number;
}

export const DEFAULT_SPRITE_STYLE: IFurniSpriteStyle = { scale: 1, offsetX: 0, offsetY: 0, tint: -1 };

const TILE_HALF_WIDTH = 32;
const TILE_HALF_HEIGHT = 16;
const BASE_ZOOM = 64;

export const applyCustomScale = (percent: number): number =>
{
    if(!Number.isFinite(percent) || (percent <= 0)) return 1;

    return Math.max(25, Math.min(300, percent)) / 100;
};

export const applyCustomTint = (tint: number): number =>
{
    if(!Number.isFinite(tint) || (tint < 0)) return -1;

    return Math.min(0xFFFFFF, Math.floor(tint));
};

const clampOffsetPercent = (percent: number): number =>
{
    if(!Number.isFinite(percent)) return 0;

    return Math.max(-99, Math.min(99, percent));
};

/* Room-axis offsets (X, Y percent of a tile) projected to screen pixels at the given zoom. Matches the Sposta pad: X-1 goes up, Y-1 goes right. */
export const projectTileOffset = (offsetX: number, offsetY: number, zoom: number): { x: number, y: number } =>
{
    const ox = clampOffsetPercent(offsetX) / 100;
    const oy = clampOffsetPercent(offsetY) / 100;
    const factor = (Number.isFinite(zoom) && (zoom > 0)) ? (zoom / BASE_ZOOM) : 1;

    return {
        x: ((ox - oy) * TILE_HALF_WIDTH * factor),
        y: ((ox + oy) * TILE_HALF_HEIGHT * factor)
    };
};

export const readSpriteStyle = (scale: number, offsetX: number, offsetY: number, tint: number): IFurniSpriteStyle =>
{
    return {
        scale: applyCustomScale(scale),
        offsetX: clampOffsetPercent(offsetX),
        offsetY: clampOffsetPercent(offsetY),
        tint: applyCustomTint(tint)
    };
};

export const isSameSpriteStyle = (a: IFurniSpriteStyle, b: IFurniSpriteStyle): boolean =>
{
    return (a.scale === b.scale) && (a.offsetX === b.offsetX) && (a.offsetY === b.offsetY) && (a.tint === b.tint);
};
