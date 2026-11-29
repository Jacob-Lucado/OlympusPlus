import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export class MessengerMessageDeletedParser implements IMessageParser
{
    private _conversationId = 0;
    private _messageId = 0;

    public flush(): boolean { this._conversationId = this._messageId = 0; return true; }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;
        this._conversationId = wrapper.readInt();
        this._messageId = wrapper.readInt();
        return true;
    }

    public get conversationId(): number { return this._conversationId; }
    public get messageId(): number { return this._messageId; }
}
