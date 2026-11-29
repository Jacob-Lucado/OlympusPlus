import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarLobbyTeamsParser } from '../../../parser/game/snowwar/SnowWarLobbyTeamsParser';

export class SnowWarLobbyTeamsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarLobbyTeamsParser);
    }

    public getParser(): SnowWarLobbyTeamsParser
    {
        return this.parser as SnowWarLobbyTeamsParser;
    }
}
