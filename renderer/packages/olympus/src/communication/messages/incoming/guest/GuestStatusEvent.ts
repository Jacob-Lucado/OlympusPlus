import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { GuestStatusParser } from '../../parser/guest/GuestStatusParser';

export class GuestStatusEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GuestStatusParser);
    }

    public getParser(): GuestStatusParser
    {
        return this.parser as GuestStatusParser;
    }
}
