import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { FurniEditorInteractionsResultMessageParser } from '../../parser/furnieditor/FurniEditorInteractionsResultMessageParser';

export class FurniEditorInteractionsResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, FurniEditorInteractionsResultMessageParser);
    }

    public getParser(): FurniEditorInteractionsResultMessageParser
    {
        return this.parser as FurniEditorInteractionsResultMessageParser;
    }
}
