import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4863): the profile header of a user; answered with GramProfile. */
export class GetGramProfileComposer implements IMessageComposer<ConstructorParameters<typeof GetGramProfileComposer>>
{
    private _data: ConstructorParameters<typeof GetGramProfileComposer>;

    constructor(userId: number)
    {
        this._data = [ userId ];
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
