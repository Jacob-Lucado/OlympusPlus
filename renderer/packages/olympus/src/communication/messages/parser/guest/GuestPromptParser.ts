import { IMessageDataWrapper, IMessageParser } from '@volt/api';

/** Asks a guest to make a real account: why now, how long the visit has left and an optional detail such as a badge. */
export class GuestPromptParser implements IMessageParser
{
    private _reason: string = '';
    private _secondsLeft: number = 0;
    private _detail: string = '';

    public flush(): boolean
    {
        this._reason = '';
        this._secondsLeft = 0;
        this._detail = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._reason = wrapper.readString();
        this._secondsLeft = wrapper.readInt();
        this._detail = wrapper.readString();

        return true;
    }

    public get reason(): string
    {
        return this._reason;
    }

    public get secondsLeft(): number
    {
        return this._secondsLeft;
    }

    public get detail(): string
    {
        return this._detail;
    }
}
