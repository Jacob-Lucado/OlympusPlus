import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export class DiscordLinkStatusParser implements IMessageParser
{
    private _configured: boolean;
    private _linked: boolean;
    private _discordId: string;
    private _username: string;
    private _avatar: string;
    private _linkedAt: number;
    private _error: string;

    public flush(): boolean
    {
        this._configured = false;
        this._linked = false;
        this._discordId = '';
        this._username = '';
        this._avatar = '';
        this._linkedAt = 0;
        this._error = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._configured = wrapper.readBoolean();
        this._linked = wrapper.readBoolean();
        this._discordId = wrapper.readString();
        this._username = wrapper.readString();
        this._avatar = wrapper.readString();
        this._linkedAt = wrapper.readInt();
        this._error = wrapper.readString();

        return true;
    }

    public get configured(): boolean
    {
        return this._configured;
    }

    public get linked(): boolean
    {
        return this._linked;
    }

    public get discordId(): string
    {
        return this._discordId;
    }

    public get username(): string
    {
        return this._username;
    }

    public get avatar(): string
    {
        return this._avatar;
    }

    public get linkedAt(): number
    {
        return this._linkedAt;
    }

    public get error(): string
    {
        return this._error;
    }
}
