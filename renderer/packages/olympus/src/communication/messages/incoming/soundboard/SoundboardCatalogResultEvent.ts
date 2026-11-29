import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SoundboardCatalogResultParser } from '../../parser/soundboard/SoundboardCatalogResultParser';

export class SoundboardCatalogResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SoundboardCatalogResultParser);
    }

    public getParser(): SoundboardCatalogResultParser
    {
        return this.parser as SoundboardCatalogResultParser;
    }
}
