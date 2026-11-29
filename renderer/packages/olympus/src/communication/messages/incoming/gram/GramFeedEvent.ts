import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { GramFeedParser } from '../../parser/gram/GramFeedParser';

export class GramFeedEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GramFeedParser);
    }

    public getParser(): GramFeedParser
    {
        return this.parser as GramFeedParser;
    }
}
