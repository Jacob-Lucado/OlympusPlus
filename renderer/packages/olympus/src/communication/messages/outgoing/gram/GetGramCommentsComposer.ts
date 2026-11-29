import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4854): the comments of one post; answered with GramComments. */
export class GetGramCommentsComposer implements IMessageComposer<ConstructorParameters<typeof GetGramCommentsComposer>>
{
    private _data: ConstructorParameters<typeof GetGramCommentsComposer>;

    constructor(postId: number)
    {
        this._data = [ postId ];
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
