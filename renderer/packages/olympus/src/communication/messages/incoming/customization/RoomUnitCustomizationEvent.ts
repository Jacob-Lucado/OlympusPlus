import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { RoomUnitCustomizationParser } from '../../parser/customization/RoomUnitCustomizationParser';

export class RoomUnitCustomizationEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, RoomUnitCustomizationParser);
    }

    public getParser(): RoomUnitCustomizationParser
    {
        return this.parser as RoomUnitCustomizationParser;
    }
}
