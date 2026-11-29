import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { MentionsListParser } from '../../parser/mentions/MentionsListParser';

export class MentionsListEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, MentionsListParser);
    }

    public getParser(): MentionsListParser
    {
        return this.parser as MentionsListParser;
    }
}
