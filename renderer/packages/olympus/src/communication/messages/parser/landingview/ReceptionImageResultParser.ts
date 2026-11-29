import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export class ReceptionImageResultParser implements IMessageParser
{
    private _success: boolean = false;
    private _errorCode: string = '';
    private _errorMessage: string = '';
    private _name: string = '';
    private _received: number = 0;
    private _complete: boolean = false;

    public flush(): boolean
    {
        this._success = false;
        this._errorCode = '';
        this._errorMessage = '';
        this._name = '';
        this._received = 0;
        this._complete = false;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._success = wrapper.readBoolean();
        this._errorCode = wrapper.readString();
        this._errorMessage = wrapper.readString();
        this._name = wrapper.readString();
        this._received = wrapper.readInt();
        this._complete = wrapper.readBoolean();

        return true;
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

    public get name(): string
    {
        return this._name;
    }

    /** Bytes the server holds after this chunk. */
    public get received(): number
    {
        return this._received;
    }

    /** True once the file is written into the folder. */
    public get complete(): boolean
    {
        return this._complete;
    }
}
