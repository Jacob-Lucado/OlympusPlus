import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { CustomBadgesParser } from '../../parser/custombadges/CustomBadgesParser';

export class CustomBadgesEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, CustomBadgesParser);
    }

    public getParser(): CustomBadgesParser
    {
        return this.parser as CustomBadgesParser;
    }
}
