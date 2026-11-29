import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { PrefixReceivedParser } from '../../../parser/inventory/prefixes/PrefixReceivedParser';

export class PrefixReceivedEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, PrefixReceivedParser);
    }

    public getParser(): PrefixReceivedParser
    {
        return this.parser as PrefixReceivedParser;
    }
}
