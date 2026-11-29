import { IMessageComposer } from '@volt/api';
import { IFurniStyle } from '../../../../api/nitro/room/IFurniStyle';

type Wire = [number, number, number, number, number, number];

export class BuildersToolStyleComposer implements IMessageComposer<Wire>
{
    private _data: Wire;

    constructor(itemId: number, style: IFurniStyle)
    {
        this._data = [itemId, style.alpha, style.scale, style.offsetX, style.offsetY, style.tint];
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
