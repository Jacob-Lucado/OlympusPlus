import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SoundboardPlayDeniedParser } from '../../parser/soundboard/SoundboardPlayDeniedParser';

export class SoundboardPlayDeniedEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SoundboardPlayDeniedParser);
    }

    public getParser(): SoundboardPlayDeniedParser
    {
        return this.parser as SoundboardPlayDeniedParser;
    }
}
