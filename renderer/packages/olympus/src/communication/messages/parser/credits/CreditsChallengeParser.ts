import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export class CreditsChallengeParser implements IMessageParser
{
    private _nonce: string = '';

    public flush(): boolean
    {
        this._nonce = '';

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._nonce = wrapper.readString();

        return true;
    }

    public get nonce(): string
    {
        return this._nonce;
    }
}
