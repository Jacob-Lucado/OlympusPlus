import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { FurniStyleParser } from '../../parser/furnistyle/FurniStyleParser';

export class FurniStyleEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, FurniStyleParser);
    }

    public getParser(): FurniStyleParser
    {
        return this.parser as FurniStyleParser;
    }
}
