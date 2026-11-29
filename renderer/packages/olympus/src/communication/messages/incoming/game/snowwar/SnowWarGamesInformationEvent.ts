import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarGamesInformationParser } from '../../../parser/game/snowwar/SnowWarGamesInformationParser';

export class SnowWarGamesInformationEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarGamesInformationParser);
    }

    public getParser(): SnowWarGamesInformationParser
    {
        return this.parser as SnowWarGamesInformationParser;
    }
}
