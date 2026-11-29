import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { GramNewPostParser } from '../../parser/gram/GramNewPostParser';

export class GramNewPostEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GramNewPostParser);
    }

    public getParser(): GramNewPostParser
    {
        return this.parser as GramNewPostParser;
    }
}
