/**
 * Opacity and tint of a room's floor and walls, and the colour behind the room, set
 * from the floorplan editor and kept server side (Olympus plugin, table
 * olympus_room_surface_style). Alpha is a percent so the wire format stays all-int;
 * tint is 0xRRGGBB or -1 for "no tint".
 */
export interface IRoomSurfaceStyle
{
    floorAlpha: number;
    floorTint: number;
    wallAlpha: number;
    wallTint: number;
    /** 0xRRGGBB, or -1 for the stock black. The client paints it: the room engine has no backdrop of its own. */
    backgroundColor: number;
}

export const DEFAULT_ROOM_SURFACE_STYLE: IRoomSurfaceStyle = { floorAlpha: 100, floorTint: -1, wallAlpha: 100, wallTint: -1, backgroundColor: -1 };

export const isDefaultRoomSurfaceStyle = (style: IRoomSurfaceStyle): boolean =>
    !!style && (style.floorAlpha === 100) && (style.floorTint === -1) && (style.wallAlpha === 100) && (style.wallTint === -1) && (style.backgroundColor === -1);
