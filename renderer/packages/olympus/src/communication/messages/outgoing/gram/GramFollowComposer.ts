import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4865): follow (true) or unfollow (false) a user; answered with the fresh GramProfile. */
export class GramFollowComposer implements IMessageComposer<ConstructorParameters<typeof GramFollowComposer>>
{
    private _data: ConstructorParameters<typeof GramFollowComposer>;

    constructor(userId: number, follow: boolean)
    {
        this._data = [ userId, follow ];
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
