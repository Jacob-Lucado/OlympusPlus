import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { TranslationResultParser } from '../../parser/translation/TranslationResultParser';

export class TranslationResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, TranslationResultParser);
    }

    public getParser(): TranslationResultParser
    {
        return this.parser as TranslationResultParser;
    }
}
