import { IMessageComposer } from '@volt/api';

/* Tile x, tile y, avatar height * 100; a negative height removes the walk tile. */
export class BuildersToolWalkTileComposer implements IMessageComposer<[number, number, number]>
{
    private _data: [number, number, number];

    constructor(x: number, y: number, height: number)
    {
        this._data = [x, y, (height < 0) ? -1 : Math.round(height * 100)];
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
