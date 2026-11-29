import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SoundboardCatalogParser } from '../../parser/soundboard/SoundboardCatalogParser';

export class SoundboardCatalogEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SoundboardCatalogParser);
    }

    public getParser(): SoundboardCatalogParser
    {
        return this.parser as SoundboardCatalogParser;
    }
}
