import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { RoomAmbientParser } from '../../parser/roomambient/RoomAmbientParser';

export class RoomAmbientEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, RoomAmbientParser);
    }

    public getParser(): RoomAmbientParser
    {
        return this.parser as RoomAmbientParser;
    }
}
