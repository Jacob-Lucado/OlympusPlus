import { IMessageDataWrapper, IMessageParser } from '@volt/api';
import { BadgeLeaderboardRarity } from './BadgeLeaderboardParser';

export const BADGE_ADMIN_ACTION_RARITY = 0;
export const BADGE_ADMIN_ACTION_UPLOAD = 1;

export class BadgeAdminResultParser implements IMessageParser
{
    private _action: number = 0;
    private _success: boolean = false;
    private _errorCode: string = '';
    private _errorMessage: string = '';
    private _badgeCode: string = '';
    private _manualRarity: BadgeLeaderboardRarity | '' = '';

    public flush(): boolean
    {
        this._action = 0;
        this._success = false;
        this._errorCode = '';
        this._errorMessage = '';
        this._badgeCode = '';
        this._manualRarity = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._action = wrapper.readInt();
        this._success = wrapper.readBoolean();
        this._errorCode = wrapper.readString();
        this._errorMessage = wrapper.readString();
        this._badgeCode = wrapper.readString();
        this._manualRarity = wrapper.readString() as BadgeLeaderboardRarity | '';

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

    public get badgeCode(): string
    {
        return this._badgeCode;
    }

    public get manualRarity(): BadgeLeaderboardRarity | ''
    {
        return this._manualRarity;
    }
}
