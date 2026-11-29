import { IMessageComposer } from '@volt/api';

export class DeleteMessengerMessageComposer implements IMessageComposer<[ number ]>
{
    constructor(private messageId: number) {}
    public getMessageArray(): [ number ] { return [ this.messageId ]; }
    public dispose(): void { return; }
}
