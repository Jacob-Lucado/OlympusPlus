import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { RoomStreamMessageParser } from './RoomStreamMessageParser';

export class RoomStreamMessageEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, RoomStreamMessageParser);
    }

    public getParser(): RoomStreamMessageParser
    {
        return this.parser as RoomStreamMessageParser;
    }
}
