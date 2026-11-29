import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarInitArenaParser } from '../../../parser/game/snowwar/SnowWarInitArenaParser';

export class SnowWarInitArenaEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarInitArenaParser);
    }

    public getParser(): SnowWarInitArenaParser
    {
        return this.parser;
    }
}
