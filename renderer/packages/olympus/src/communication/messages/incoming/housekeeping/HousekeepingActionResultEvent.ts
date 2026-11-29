import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { HousekeepingActionResultParser } from '../../parser/housekeeping/HousekeepingActionResultParser';

export class HousekeepingActionResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, HousekeepingActionResultParser);
    }

    public getParser(): HousekeepingActionResultParser
    {
        return this.parser as HousekeepingActionResultParser;
    }
}
