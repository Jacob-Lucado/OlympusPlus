import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarStartLobbyCounterParser } from '../../../parser/game/snowwar/SnowWarStartLobbyCounterParser';

export class SnowWarStartLobbyCounterEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarStartLobbyCounterParser);
    }

    public getParser(): SnowWarStartLobbyCounterParser
    {
        return this.parser as SnowWarStartLobbyCounterParser;
    }
}
