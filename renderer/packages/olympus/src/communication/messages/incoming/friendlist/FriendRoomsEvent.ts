import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { FriendRoomsParser } from '../../parser/friendlist/FriendRoomsParser';

export class FriendRoomsEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, FriendRoomsParser);
    }

    public getParser(): FriendRoomsParser
    {
        return this.parser as FriendRoomsParser;
    }
}
