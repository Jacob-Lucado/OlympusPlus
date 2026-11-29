import { IMessageDataWrapper } from '@volt/api';

export class FriendRoomData
{
    private _roomId: number;
    private _roomName: string;
    private _ownerName: string;
    private _userCount: number;
    private _maxUserCount: number;
    private _friendIds: number[];

    constructor(wrapper: IMessageDataWrapper)
    {
        if(!wrapper) throw new Error('invalid_wrapper');

        this._roomId = wrapper.readInt();
        this._roomName = wrapper.readString();
        this._ownerName = wrapper.readString();
        this._userCount = wrapper.readInt();
        this._maxUserCount = wrapper.readInt();
        this._friendIds = [];

        let totalFriends = wrapper.readInt();

        while(totalFriends > 0)
        {
            this._friendIds.push(wrapper.readInt());

            totalFriends--;
        }
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get roomName(): string
    {
        return this._roomName;
    }

    public get ownerName(): string
    {
        return this._ownerName;
    }

    public get userCount(): number
    {
        return this._userCount;
    }

    public get maxUserCount(): number
    {
        return this._maxUserCount;
    }

    public get friendIds(): number[]
    {
        return this._friendIds;
    }
}
