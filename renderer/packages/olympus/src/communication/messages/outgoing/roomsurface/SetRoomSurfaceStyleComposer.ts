import { IMessageComposer } from '@volt/api';
import { IRoomSurfaceStyle } from '../../../../api/nitro/room/IRoomSurfaceStyle';

type Wire = [number, number, number, number, number];

export class SetRoomSurfaceStyleComposer implements IMessageComposer<Wire>
{
    private _data: Wire;

    constructor(style: IRoomSurfaceStyle)
    {
        this._data = [style.floorAlpha, style.floorTint, style.wallAlpha, style.wallTint, style.backgroundColor ?? -1];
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
