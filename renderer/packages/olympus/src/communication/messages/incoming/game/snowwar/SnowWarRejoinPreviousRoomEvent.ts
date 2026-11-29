import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarRejoinPreviousRoomParser } from '../../../parser/game/snowwar/SnowWarRejoinPreviousRoomParser';

export class SnowWarRejoinPreviousRoomEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarRejoinPreviousRoomParser);
    }

    public getParser(): SnowWarRejoinPreviousRoomParser
    {
        return this.parser;
    }
}
