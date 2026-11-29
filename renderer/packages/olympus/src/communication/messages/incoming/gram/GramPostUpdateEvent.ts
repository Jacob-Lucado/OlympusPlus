import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { GramPostUpdateParser } from '../../parser/gram/GramPostUpdateParser';

export class GramPostUpdateEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GramPostUpdateParser);
    }

    public getParser(): GramPostUpdateParser
    {
        return this.parser as GramPostUpdateParser;
    }
}
