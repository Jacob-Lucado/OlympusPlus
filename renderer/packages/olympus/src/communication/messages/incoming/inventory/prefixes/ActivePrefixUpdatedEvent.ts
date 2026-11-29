import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { ActivePrefixUpdatedParser } from '../../../parser/inventory/prefixes/ActivePrefixUpdatedParser';

export class ActivePrefixUpdatedEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, ActivePrefixUpdatedParser);
    }

    public getParser(): ActivePrefixUpdatedParser
    {
        return this.parser as ActivePrefixUpdatedParser;
    }
}
