import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { UserPrefixesParser } from '../../../parser/inventory/prefixes/UserPrefixesParser';

export class UserPrefixesEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, UserPrefixesParser);
    }

    public getParser(): UserPrefixesParser
    {
        return this.parser as UserPrefixesParser;
    }
}
