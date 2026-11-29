import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4852): like (true) or unlike (false) a post; answered with GramPostUpdate. */
export class GramLikeComposer implements IMessageComposer<ConstructorParameters<typeof GramLikeComposer>>
{
    private _data: ConstructorParameters<typeof GramLikeComposer>;

    constructor(postId: number, liked: boolean)
    {
        this._data = [ postId, liked ];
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
