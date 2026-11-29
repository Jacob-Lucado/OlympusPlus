import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { CreditsChallengeParser } from '../../parser/credits/CreditsChallengeParser';

export class CreditsChallengeEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, CreditsChallengeParser);
    }

    public getParser(): CreditsChallengeParser
    {
        return this.parser as CreditsChallengeParser;
    }
}
