import { IMessageComposer } from '@volt/api';

export class RequestFriendRoomsComposer implements IMessageComposer<ConstructorParameters<typeof RequestFriendRoomsComposer>>
{
    private _data: ConstructorParameters<typeof RequestFriendRoomsComposer>;

    constructor()
    {
        this._data = [];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
