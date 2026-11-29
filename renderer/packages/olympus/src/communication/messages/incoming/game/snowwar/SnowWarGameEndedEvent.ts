import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarGameEndedParser } from '../../../parser/game/snowwar/SnowWarGameEndedParser';

export class SnowWarGameEndedEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarGameEndedParser);
    }

    public getParser(): SnowWarGameEndedParser
    {
        return this.parser;
    }
}
