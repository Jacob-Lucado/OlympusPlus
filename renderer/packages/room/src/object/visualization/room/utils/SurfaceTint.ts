/**
 * A surface tint is the colour of the material, not of the light: each plane still
 * gets its own shade (walls 0xFFFFFF/0xCCCCCC/0x999999, floor sides 0xDDDDDD/0xBBBBBB),
 * so the tint is multiplied by it channel by channel instead of replacing it.
 */
export const shadeSurfaceTint = (tint: number, shade: number): number =>
{
    let result = 0;

    for(const shift of [ 0, 8, 16 ])
    {
        const channel = Math.round((((tint >> shift) & 0xFF) * ((shade >> shift) & 0xFF)) / 0xFF);

        result |= (channel << shift);
    }

    return result;
};
