import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export class RoomStreamMessageParser implements IMessageParser
{
    private _roomId: number;
    private _kind: string;
    private _url: string;
    private _setBy: string;
    private _token: number;
    private _queued: number;

    flush(): boolean
    {
        this._roomId = 0;
        this._kind = '';
        this._url = '';
        this._setBy = '';
        this._token = 0;
        this._queued = 0;

        return true;
    }

    parse(wrapper: IMessageDataWrapper): boolean
    {
        this._roomId = wrapper.readInt();
        this._kind = wrapper.readString();
        this._url = wrapper.readString();
        this._setBy = wrapper.readString();
        this._token = wrapper.readInt();
        this._queued = wrapper.readInt();

        return true;
    }

    public get roomId(): number
    {
        return this._roomId;
    }

    public get kind(): string
    {
        return this._kind;
    }

    public get url(): string
    {
        return this._url;
    }

    public get setBy(): string
    {
        return this._setBy;
    }

    public get token(): number
    {
        return this._token;
    }

    public get queued(): number
    {
        return this._queued;
    }
}
