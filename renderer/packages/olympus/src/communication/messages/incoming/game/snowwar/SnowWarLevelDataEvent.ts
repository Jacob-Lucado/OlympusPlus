import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarLevelDataParser } from '../../../parser/game/snowwar/SnowWarLevelDataParser';

export class SnowWarLevelDataEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarLevelDataParser);
    }

    public getParser(): SnowWarLevelDataParser
    {
        return this.parser as SnowWarLevelDataParser;
    }
}
