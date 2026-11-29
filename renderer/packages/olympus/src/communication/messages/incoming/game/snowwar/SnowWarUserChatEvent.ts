import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarUserChatParser } from '../../../parser/game/snowwar/SnowWarUserChatParser';

export class SnowWarUserChatEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarUserChatParser);
    }

    public getParser(): SnowWarUserChatParser
    {
        return this.parser as SnowWarUserChatParser;
    }
}
