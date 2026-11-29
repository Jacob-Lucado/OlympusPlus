import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { BadgeAdminResultParser } from '../../../parser/inventory/badges/BadgeAdminResultParser';

export class BadgeAdminResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, BadgeAdminResultParser);
    }

    public getParser(): BadgeAdminResultParser
    {
        return this.parser as BadgeAdminResultParser;
    }
}
