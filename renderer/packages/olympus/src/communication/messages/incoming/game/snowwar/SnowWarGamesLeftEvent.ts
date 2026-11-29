import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarGamesLeftParser } from '../../../parser/game/snowwar/SnowWarGamesLeftParser';

export class SnowWarGamesLeftEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarGamesLeftParser);
    }

    public getParser(): SnowWarGamesLeftParser
    {
        return this.parser as SnowWarGamesLeftParser;
    }
}
