import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { RoomSurfaceStyleParser } from '../../parser/roomsurface/RoomSurfaceStyleParser';

export class RoomSurfaceStyleEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, RoomSurfaceStyleParser);
    }

    public getParser(): RoomSurfaceStyleParser
    {
        return this.parser as RoomSurfaceStyleParser;
    }
}
