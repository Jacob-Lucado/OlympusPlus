import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { CustomBadgeTextsParser } from '../../parser/custombadges/CustomBadgeTextsParser';

export class CustomBadgeTextsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, CustomBadgeTextsParser);
    }

    public getParser(): CustomBadgeTextsParser
    {
        return this.parser as CustomBadgeTextsParser;
    }
}
