import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarQueuePositionParser } from '../../../parser/game/snowwar/SnowWarQueuePositionParser';

export class SnowWarQueuePositionEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarQueuePositionParser);
    }

    public getParser(): SnowWarQueuePositionParser
    {
        return this.parser as SnowWarQueuePositionParser;
    }
}
