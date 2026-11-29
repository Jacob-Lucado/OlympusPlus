import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { EmuStatsParser } from '../../parser/emustats/EmuStatsParser';

export class EmuStatsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, EmuStatsParser);
    }

    public getParser(): EmuStatsParser
    {
        return this.parser as EmuStatsParser;
    }
}
