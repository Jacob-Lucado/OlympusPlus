import { IMessageComposer } from '@volt/api';

export class ClearMessengerConversationComposer implements IMessageComposer<[ number ]>
{
    constructor(private conversationId: number) {}
    public getMessageArray(): [ number ] { return [ this.conversationId ]; }
    public dispose(): void { return; }
}
