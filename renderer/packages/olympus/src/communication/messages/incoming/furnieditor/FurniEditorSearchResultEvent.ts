import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { FurniEditorSearchResultMessageParser } from '../../parser/furnieditor/FurniEditorSearchResultMessageParser';

export class FurniEditorSearchResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, FurniEditorSearchResultMessageParser);
    }

    public getParser(): FurniEditorSearchResultMessageParser
    {
        return this.parser as FurniEditorSearchResultMessageParser;
    }
}
