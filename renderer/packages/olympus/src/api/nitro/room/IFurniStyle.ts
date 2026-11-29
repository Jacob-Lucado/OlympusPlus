/**
 * Per-item cosmetic overrides set from the Builders Tool and kept server side
 * (Olympus plugin, table olympus_furni_style). Percentages are integers so the
 * wire format stays all-int; tint is 0xRRGGBB or -1 for "no tint".
 */
export interface IFurniStyle
{
    alpha: number;
    scale: number;
    offsetX: number;
    offsetY: number;
    tint: number;
}

export const DEFAULT_FURNI_STYLE: IFurniStyle = { alpha: 100, scale: 100, offsetX: 0, offsetY: 0, tint: -1 };

export const isDefaultFurniStyle = (style: IFurniStyle): boolean =>
    !!style && (style.alpha === 100) && (style.scale === 100) && (style.offsetX === 0) && (style.offsetY === 0) && (style.tint === -1);

/* Which fields a room-wide style update overwrites; the offset pair always travels together. */
export const FURNI_STYLE_MASK = { ALPHA: 1, SCALE: 2, OFFSET: 4, TINT: 8 } as const;

export const furniStyleMaskOf = (changes: Partial<IFurniStyle>): number =>
{
    let mask = 0;

    if('alpha' in changes) mask |= FURNI_STYLE_MASK.ALPHA;
    if('scale' in changes) mask |= FURNI_STYLE_MASK.SCALE;
    if(('offsetX' in changes) || ('offsetY' in changes)) mask |= FURNI_STYLE_MASK.OFFSET;
    if('tint' in changes) mask |= FURNI_STYLE_MASK.TINT;

    return mask;
};
