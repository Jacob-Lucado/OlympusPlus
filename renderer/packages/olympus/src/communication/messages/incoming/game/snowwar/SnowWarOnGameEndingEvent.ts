import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarOnGameEndingParser } from '../../../parser/game/snowwar/SnowWarOnGameEndingParser';

export class SnowWarOnGameEndingEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarOnGameEndingParser);
    }

    public getParser(): SnowWarOnGameEndingParser
    {
        return this.parser as SnowWarOnGameEndingParser;
    }
}
