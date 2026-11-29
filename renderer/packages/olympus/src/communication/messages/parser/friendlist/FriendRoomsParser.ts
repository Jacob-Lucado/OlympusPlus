import { IMessageDataWrapper, IMessageParser } from '@volt/api';
import { FriendRoomData } from './FriendRoomData';

export class FriendRoomsParser implements IMessageParser
{
    private _rooms: FriendRoomData[];

    public flush(): boolean
    {
        this._rooms = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        let totalRooms = wrapper.readInt();

        while(totalRooms > 0)
        {
            this._rooms.push(new FriendRoomData(wrapper));

            totalRooms--;
        }

        return true;
    }

    public get rooms(): FriendRoomData[]
    {
        return this._rooms;
    }
}
