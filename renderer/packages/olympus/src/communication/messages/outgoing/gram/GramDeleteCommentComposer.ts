import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4857): remove one comment (own, or any with acc_supporttool); answered like GramComment. */
export class GramDeleteCommentComposer implements IMessageComposer<ConstructorParameters<typeof GramDeleteCommentComposer>>
{
    private _data: ConstructorParameters<typeof GramDeleteCommentComposer>;

    constructor(commentId: number)
    {
        this._data = [ commentId ];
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
