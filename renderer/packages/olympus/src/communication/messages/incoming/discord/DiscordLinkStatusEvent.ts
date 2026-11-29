import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { DiscordLinkStatusParser } from '../../parser/discord/DiscordLinkStatusParser';

export class DiscordLinkStatusEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, DiscordLinkStatusParser);
    }

    public getParser(): DiscordLinkStatusParser
    {
        return this.parser as DiscordLinkStatusParser;
    }
}
