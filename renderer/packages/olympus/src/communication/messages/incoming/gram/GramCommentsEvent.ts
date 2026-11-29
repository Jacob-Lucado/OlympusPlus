import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { GramCommentsParser } from '../../parser/gram/GramCommentsParser';

export class GramCommentsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GramCommentsParser);
    }

    public getParser(): GramCommentsParser
    {
        return this.parser as GramCommentsParser;
    }
}
