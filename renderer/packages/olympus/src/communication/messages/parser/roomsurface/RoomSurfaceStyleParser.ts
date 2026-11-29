import { IMessageDataWrapper, IMessageParser } from '@volt/api';
import { IRoomSurfaceStyle } from '../../../../api/nitro/room/IRoomSurfaceStyle';

export class RoomSurfaceStyleParser implements IMessageParser
{
    private _style: IRoomSurfaceStyle;

    public flush(): boolean
    {
        this._style = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._style = {
            floorAlpha: wrapper.readInt(),
            floorTint: wrapper.readInt(),
            wallAlpha: wrapper.readInt(),
            wallTint: wrapper.readInt(),
            // A plugin that predates the background colour stops after the wall tint.
            backgroundColor: (wrapper.bytesAvailable ? wrapper.readInt() : -1)
        };

        return true;
    }

    public get style(): IRoomSurfaceStyle
    {
        return this._style;
    }
}
