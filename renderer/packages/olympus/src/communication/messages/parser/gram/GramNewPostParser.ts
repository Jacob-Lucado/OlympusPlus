import { IMessageDataWrapper, IMessageParser } from '@volt/api';
import { IGramPost, readGramPost } from './GramFeedParser';

export interface IGramNewPost
{
    post: IGramPost;
    /** True when the author is the receiver or one of the people the receiver follows: the post belongs on the home feed. */
    inHome: boolean;
}

/** Olympus plugin push (header 4862) to every online player when a post is published, so the open feeds grow without reloading. */
export class GramNewPostParser implements IMessageParser
{
    private _data: IGramNewPost = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const post = readGramPost(wrapper);
        const inHome = wrapper.readBoolean();

        this._data = { post, inHome };

        return true;
    }

    public get data(): IGramNewPost
    {
        return this._data;
    }
}
