import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { BadgeLeaderboardParser } from '../../../parser/inventory/badges/BadgeLeaderboardParser';

export class BadgeLeaderboardEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, BadgeLeaderboardParser);
    }

    public getParser(): BadgeLeaderboardParser
    {
        return this.parser as BadgeLeaderboardParser;
    }
}
