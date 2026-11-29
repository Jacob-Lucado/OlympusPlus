import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { ReceptionImageResultParser } from '../../parser/landingview/ReceptionImageResultParser';

export class ReceptionImageResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, ReceptionImageResultParser);
    }

    public getParser(): ReceptionImageResultParser
    {
        return this.parser as ReceptionImageResultParser;
    }
}
