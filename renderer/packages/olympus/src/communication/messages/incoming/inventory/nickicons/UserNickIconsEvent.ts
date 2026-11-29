import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { UserNickIconsParser } from '../../../parser/inventory/nickicons/UserNickIconsParser';

export class UserNickIconsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, UserNickIconsParser);
    }

    public getParser(): UserNickIconsParser
    {
        return this.parser as UserNickIconsParser;
    }
}
