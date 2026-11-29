import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SoundboardSettingsParser } from '../../parser/soundboard/SoundboardSettingsParser';

export class SoundboardSettingsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SoundboardSettingsParser);
    }

    public getParser(): SoundboardSettingsParser
    {
        return this.parser as SoundboardSettingsParser;
    }
}
