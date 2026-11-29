import { IPartColor } from '@volt/api';
import { PartColor } from '@volt/avatar';

/* Colour ids from this value up carry an RGB value (id & 0xFFFFFF) instead of a
   palette index, so a figure string can hold any colour the user picks. */
export const CUSTOM_COLOR_ID_BASE = 0x1000000;

export const IsCustomColorId = (id: number): boolean => Number.isInteger(id) && (id >= CUSTOM_COLOR_ID_BASE) && (id < (CUSTOM_COLOR_ID_BASE * 2));

export const EncodeCustomColorId = (rgb: number): number => (CUSTOM_COLOR_ID_BASE | (rgb & 0xFFFFFF));

export const GetCustomColorRgb = (id: number): number => (id & 0xFFFFFF);

export const CreateCustomPartColor = (id: number): IPartColor => new PartColor({
    id,
    index: -1,
    club: 0,
    selectable: true,
    hexCode: GetCustomColorRgb(id).toString(16).padStart(6, '0')
});
