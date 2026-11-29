import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4850): one page of the photo feed, optionally of a single user (0 = everyone). */
export class GetGramFeedComposer implements IMessageComposer<ConstructorParameters<typeof GetGramFeedComposer>>
{
    private _data: ConstructorParameters<typeof GetGramFeedComposer>;

    constructor(page: number, userId: number = 0)
    {
        this._data = [ page, userId ];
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
