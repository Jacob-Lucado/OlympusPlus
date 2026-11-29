import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { WheelRecentWinsParser } from '../../parser/wheel/WheelRecentWinsParser';

export class WheelRecentWinsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WheelRecentWinsParser);
    }

    public getParser(): WheelRecentWinsParser
    {
        return this.parser as WheelRecentWinsParser;
    }
}
