import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { BattlePassAdminParser } from '../../parser/battlepass/BattlePassAdminParser';

export class BattlePassAdminEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, BattlePassAdminParser);
    }

    public getParser(): BattlePassAdminParser
    {
        return this.parser as BattlePassAdminParser;
    }
}
