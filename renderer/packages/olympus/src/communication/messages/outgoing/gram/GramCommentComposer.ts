import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4856): post a comment; answered with GramComments and GramPostUpdate. */
export class GramCommentComposer implements IMessageComposer<ConstructorParameters<typeof GramCommentComposer>>
{
    private _data: ConstructorParameters<typeof GramCommentComposer>;

    constructor(postId: number, message: string)
    {
        this._data = [ postId, message ];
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
