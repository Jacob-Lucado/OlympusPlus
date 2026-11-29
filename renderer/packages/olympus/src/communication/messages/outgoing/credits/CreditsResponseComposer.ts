import { IMessageComposer } from '@volt/api';

export class CreditsResponseComposer implements IMessageComposer<ConstructorParameters<typeof CreditsResponseComposer>>
{
    private _data: ConstructorParameters<typeof CreditsResponseComposer>;

    constructor(answer: string)
    {
        this._data = [ answer ];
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
