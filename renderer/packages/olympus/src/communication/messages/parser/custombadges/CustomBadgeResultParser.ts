import { IMessageDataWrapper, IMessageParser } from '@volt/api';
import { ICustomBadgeInfo, ReadCustomBadge } from './CustomBadgesParser';

export const CUSTOM_BADGE_ACTION_SAVE = 0;
export const CUSTOM_BADGE_ACTION_DELETE = 1;

export class CustomBadgeResultParser implements IMessageParser
{
    private _action: number = 0;
    private _success: boolean = false;
    private _errorCode: string = '';
    private _errorMessage: string = '';
    private _badge: ICustomBadgeInfo = null;

    public flush(): boolean
    {
        this._action = 0;
        this._success = false;
        this._errorCode = '';
        this._errorMessage = '';
        this._badge = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._action = wrapper.readInt();
        this._success = wrapper.readBoolean();
        this._errorCode = wrapper.readString();
        this._errorMessage = wrapper.readString();
        this._badge = ReadCustomBadge(wrapper);

        return true;
    }

    public get action(): number
    {
        return this._action;
    }

    public get success(): boolean
    {
        return this._success;
    }

    public get errorCode(): string
    {
        return this._errorCode;
    }

    public get errorMessage(): string
    {
        return this._errorMessage;
    }

    public get badge(): ICustomBadgeInfo
    {
        return this._badge;
    }
}
