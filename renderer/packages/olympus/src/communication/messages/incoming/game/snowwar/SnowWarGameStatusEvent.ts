import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarGameStatusParser } from '../../../parser/game/snowwar/SnowWarGameStatusParser';

export class SnowWarGameStatusEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarGameStatusParser);
    }

    public getParser(): SnowWarGameStatusParser
    {
        return this.parser as SnowWarGameStatusParser;
    }
}
