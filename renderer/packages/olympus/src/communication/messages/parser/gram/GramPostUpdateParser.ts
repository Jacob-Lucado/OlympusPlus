import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface IGramPostUpdate
{
    postId: number;
    likeCount: number;
    commentCount: number;
    likedByMe: boolean;
}

/**
 * Olympus plugin push (header 4853) after a like, a comment or a comment removal: the fresh
 * counters of that post for the acting user, so the card updates without reloading the feed.
 */
export class GramPostUpdateParser implements IMessageParser
{
    private _data: IGramPostUpdate = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = {
            postId: wrapper.readInt(),
            likeCount: wrapper.readInt(),
            commentCount: wrapper.readInt(),
            likedByMe: wrapper.readBoolean()
        };

        return true;
    }

    public get data(): IGramPostUpdate
    {
        return this._data;
    }
}
