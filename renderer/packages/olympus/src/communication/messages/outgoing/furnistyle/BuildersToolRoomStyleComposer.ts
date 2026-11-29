import { IMessageComposer } from '@volt/api';
import { IFurniStyle } from '../../../../api/nitro/room/IFurniStyle';

type Wire = [number, number, number, number, number, number];

/* Mask (FURNI_STYLE_MASK bits) says which of the values every floor item in the room takes. */
export class BuildersToolRoomStyleComposer implements IMessageComposer<Wire>
{
    private _data: Wire;

    constructor(mask: number, style: IFurniStyle)
    {
        this._data = [mask, style.alpha, style.scale, style.offsetX, style.offsetY, style.tint];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
