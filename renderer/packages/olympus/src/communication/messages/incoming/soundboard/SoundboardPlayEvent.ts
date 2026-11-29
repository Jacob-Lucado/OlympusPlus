import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SoundboardPlayParser } from '../../parser/soundboard/SoundboardPlayParser';

export class SoundboardPlayEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SoundboardPlayParser);
    }

    public getParser(): SoundboardPlayParser
    {
        return this.parser as SoundboardPlayParser;
    }
}
