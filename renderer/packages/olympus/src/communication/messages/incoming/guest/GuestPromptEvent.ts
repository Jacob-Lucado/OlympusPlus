import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { GuestPromptParser } from '../../parser/guest/GuestPromptParser';

export class GuestPromptEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GuestPromptParser);
    }

    public getParser(): GuestPromptParser
    {
        return this.parser as GuestPromptParser;
    }
}
