import type { IRoomSurfaceStyle } from '@volt/olympus';
import { RoomMapData } from '../object';

export class RoomData
{
    private _roomId: number;
    private _data: RoomMapData;
    private _floorType: string;
    private _wallType: string;
    private _landscapeType: string;
    private _surfaceStyle: IRoomSurfaceStyle;

    constructor(roomId: number, data: RoomMapData)
    {
        this._roomId = roomId;
        this._data = data;
        this._floorType = null;
        this._wallType = null;
        this._landscapeType = null;
        this._surfaceStyle = null;
    }

    public get surfaceStyle(): IRoomSurfaceStyle
    {
        return this._surfaceStyle;
    }

    public set surfaceStyle(style: IRoomSurfaceStyle)
    {
        this._surfaceStyle = style;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get data(): RoomMapData
    {
        return this._data;
    }

    public get floorType(): string
    {
        return this._floorType;
    }

    public set floorType(type: string)
    {
        this._floorType = type;
    }

    public get wallType(): string
    {
        return this._wallType;
    }

    public set wallType(type: string)
    {
        this._wallType = type;
    }

    public get landscapeType(): string
    {
        return this._landscapeType;
    }

    public set landscapeType(type: string)
    {
        this._landscapeType = type;
    }
}
