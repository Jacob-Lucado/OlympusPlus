import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { WheelAdminPrizesParser } from '../../parser/wheel/WheelAdminPrizesParser';

export class WheelAdminPrizesEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, WheelAdminPrizesParser);
    }

    public getParser(): WheelAdminPrizesParser
    {
        return this.parser as WheelAdminPrizesParser;
    }
}
