import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarUserRematchedParser } from '../../../parser/game/snowwar/SnowWarUserRematchedParser';

export class SnowWarUserRematchedEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarUserRematchedParser);
    }

    public getParser(): SnowWarUserRematchedParser
    {
        return this.parser as SnowWarUserRematchedParser;
    }
}
