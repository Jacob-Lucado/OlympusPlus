import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { MentionReceivedParser } from '../../parser/mentions/MentionReceivedParser';

export class MentionReceivedEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, MentionReceivedParser);
    }

    public getParser(): MentionReceivedParser
    {
        return this.parser as MentionReceivedParser;
    }
}
