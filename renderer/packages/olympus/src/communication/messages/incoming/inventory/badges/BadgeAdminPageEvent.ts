import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { BadgeAdminPageParser } from '../../../parser/inventory/badges/BadgeAdminPageParser';

export class BadgeAdminPageEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, BadgeAdminPageParser);
    }

    public getParser(): BadgeAdminPageParser
    {
        return this.parser as BadgeAdminPageParser;
    }
}
