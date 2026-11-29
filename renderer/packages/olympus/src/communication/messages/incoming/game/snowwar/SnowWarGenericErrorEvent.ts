import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarGenericErrorParser } from '../../../parser/game/snowwar/SnowWarGenericErrorParser';

export class SnowWarGenericErrorEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarGenericErrorParser);
    }

    public getParser(): SnowWarGenericErrorParser
    {
        return this.parser as SnowWarGenericErrorParser;
    }
}
