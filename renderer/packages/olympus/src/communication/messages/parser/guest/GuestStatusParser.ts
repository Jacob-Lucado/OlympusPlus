import { IMessageDataWrapper, IMessageParser } from '@volt/api';

/** Sent at login to a guest player: how long the visit has left and where to make it a real account. */
export class GuestStatusParser implements IMessageParser
{
    private _secondsLeft: number = 0;
    private _visitSeconds: number = 0;
    private _claimPath: string = '';
    private _startCredits: number = 0;

    public flush(): boolean
    {
        this._secondsLeft = 0;
        this._visitSeconds = 0;
        this._claimPath = '';
        this._startCredits = 0;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._secondsLeft = wrapper.readInt();
        this._visitSeconds = wrapper.readInt();
        this._claimPath = wrapper.readString();
        this._startCredits = wrapper.readInt();

        return true;
    }

    public get secondsLeft(): number
    {
        return this._secondsLeft;
    }

    public get visitSeconds(): number
    {
        return this._visitSeconds;
    }

    public get claimPath(): string
    {
        return this._claimPath;
    }

    public get startCredits(): number
    {
        return this._startCredits;
    }
}
