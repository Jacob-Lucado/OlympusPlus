import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { BattlePassParser } from '../../parser/battlepass/BattlePassParser';

export class BattlePassEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, BattlePassParser);
    }

    public getParser(): BattlePassParser
    {
        return this.parser as BattlePassParser;
    }
}
