import { IMessageComposer } from '@volt/api';

export class RoomStreamEndedComposer implements IMessageComposer<[ number, number ]>
{
    constructor(private roomId: number, private token: number)
    {}

    public getMessageArray(): [ number, number ]
    {
        return [ this.roomId, this.token ];
    }

    public dispose(): void
    {
        return;
    }
}
