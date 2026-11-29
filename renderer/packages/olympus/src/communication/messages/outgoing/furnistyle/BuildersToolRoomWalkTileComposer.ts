import { IMessageComposer } from '@volt/api';

/* Avatar height * 100 for every tile of the room; a negative height removes all the walk tiles. */
export class BuildersToolRoomWalkTileComposer implements IMessageComposer<[number]>
{
    private _data: [number];

    constructor(height: number)
    {
        this._data = [(height < 0) ? -1 : Math.round(height * 100)];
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
