import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { WheelDataParser } from '../../parser/wheel/WheelDataParser';

export class WheelDataEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WheelDataParser);
    }

    public getParser(): WheelDataParser
    {
        return this.parser as WheelDataParser;
    }
}
