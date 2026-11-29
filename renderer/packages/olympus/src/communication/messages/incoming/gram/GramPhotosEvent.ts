import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { GramPhotosParser } from '../../parser/gram/GramPhotosParser';

export class GramPhotosEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, GramPhotosParser);
    }

    public getParser(): GramPhotosParser
    {
        return this.parser as GramPhotosParser;
    }
}
