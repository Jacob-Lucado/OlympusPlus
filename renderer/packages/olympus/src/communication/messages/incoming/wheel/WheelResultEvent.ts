import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { WheelResultParser } from '../../parser/wheel/WheelResultParser';

export class WheelResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WheelResultParser);
    }

    public getParser(): WheelResultParser
    {
        return this.parser as WheelResultParser;
    }
}
