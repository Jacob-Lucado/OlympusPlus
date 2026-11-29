import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarFullGameStatusParser } from '../../../parser/game/snowwar/SnowWarFullGameStatusParser';

export class SnowWarFullGameStatusEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarFullGameStatusParser);
    }

    public getParser(): SnowWarFullGameStatusParser
    {
        return this.parser as SnowWarFullGameStatusParser;
    }
}
