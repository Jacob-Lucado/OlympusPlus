import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarPlayerExitedArenaParser } from '../../../parser/game/snowwar/SnowWarPlayerExitedArenaParser';

export class SnowWarPlayerExitedArenaEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarPlayerExitedArenaParser);
    }

    public getParser(): SnowWarPlayerExitedArenaParser
    {
        return this.parser as SnowWarPlayerExitedArenaParser;
    }
}
