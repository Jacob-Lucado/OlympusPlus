import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface IGramPost
{
    postId: number;
    userId: number;
    username: string;
    figure: string;
    roomId: number;
    roomName: string;
    timestamp: number;
    url: string;
    message: string;
    likeCount: number;
    commentCount: number;
    likedByMe: boolean;
}

export interface IGramFeedData
{
    page: number;
    userId: number;
    hasMore: boolean;
    posts: IGramPost[];
}

export const readGramPost = (wrapper: IMessageDataWrapper): IGramPost => ({
    postId: wrapper.readInt(),
    userId: wrapper.readInt(),
    username: wrapper.readString(),
    figure: wrapper.readString(),
    roomId: wrapper.readInt(),
    roomName: wrapper.readString(),
    timestamp: wrapper.readInt(),
    url: wrapper.readString(),
    message: wrapper.readString(),
    likeCount: wrapper.readInt(),
    commentCount: wrapper.readInt(),
    likedByMe: wrapper.readBoolean()
});

/**
 * Olympus plugin reply to `GetGramFeed` (header 4851): one page of posts (photos published from
 * the camera or text posts, `url` empty), newest first, with the counters the card shows. `userId` echoes the request filter (0 = everyone).
 */
export class GramFeedParser implements IMessageParser
{
    private _data: IGramFeedData = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const page = wrapper.readInt();
        const userId = wrapper.readInt();
        const hasMore = wrapper.readBoolean();
        const posts: IGramPost[] = [];
        let count = wrapper.readInt();

        while(count > 0)
        {
            posts.push(readGramPost(wrapper));

            count--;
        }

        this._data = { page, userId, hasMore, posts };

        return true;
    }

    public get data(): IGramFeedData
    {
        return this._data;
    }
}
