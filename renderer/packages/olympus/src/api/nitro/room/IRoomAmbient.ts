/**
 * Colour grading of a whole room, set from the floorplan editor and kept server side
 * (Olympus plugin, table olympus_room_ambient). All ints on the wire: color is an
 * 0xRRGGBB multiplier, brightness / saturation / contrast are percents where 100
 * leaves the room untouched.
 */
export interface IRoomAmbientGrade
{
    color: number;
    brightness: number;
    saturation: number;
    contrast: number;
}

export interface IRoomAmbientKeyframe extends IRoomAmbientGrade
{
    /** Minute of the hotel day, 0..1439. */
    minute: number;
}

export interface IRoomAmbient
{
    enabled: boolean;
    /** ROOM_AMBIENT_MODE_FIXED uses `fixed`; ROOM_AMBIENT_MODE_SCHEDULE interpolates `keyframes` on hotel time. */
    mode: number;
    fixed: IRoomAmbientGrade;
    keyframes: IRoomAmbientKeyframe[];
}

export const ROOM_AMBIENT_MODE_FIXED = 0;
export const ROOM_AMBIENT_MODE_SCHEDULE = 1;
