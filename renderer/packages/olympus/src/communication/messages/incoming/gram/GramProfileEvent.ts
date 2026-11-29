import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { GramProfileParser } from '../../parser/gram/GramProfileParser';

export class GramProfileEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GramProfileParser);
    }

    public getParser(): GramProfileParser
    {
        return this.parser as GramProfileParser;
    }
}
