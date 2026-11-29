import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { CustomPrefixPurchaseFailedParser } from '../../../parser/inventory/prefixes/CustomPrefixPurchaseFailedParser';

export class CustomPrefixPurchaseFailedEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, CustomPrefixPurchaseFailedParser);
    }

    public getParser(): CustomPrefixPurchaseFailedParser
    {
        return this.parser as CustomPrefixPurchaseFailedParser;
    }
}
