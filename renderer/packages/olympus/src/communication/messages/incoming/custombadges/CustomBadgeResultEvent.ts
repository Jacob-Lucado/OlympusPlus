import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { CustomBadgeResultParser } from '../../parser/custombadges/CustomBadgeResultParser';

export class CustomBadgeResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, CustomBadgeResultParser);
    }

    public getParser(): CustomBadgeResultParser
    {
        return this.parser as CustomBadgeResultParser;
    }
}
