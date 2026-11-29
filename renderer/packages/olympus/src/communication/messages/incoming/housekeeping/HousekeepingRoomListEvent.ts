import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { HousekeepingRoomListParser } from '../../parser/housekeeping/HousekeepingRoomListParser';

export class HousekeepingRoomListEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, HousekeepingRoomListParser);
    }

    public getParser(): HousekeepingRoomListParser
    {
        return this.parser as HousekeepingRoomListParser;
    }
}
