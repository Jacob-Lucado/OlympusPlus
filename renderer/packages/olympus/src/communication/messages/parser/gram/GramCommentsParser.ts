import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface IGramComment
{
    id: number;
    userId: number;
    username: string;
    figure: string;
    message: string;
    timestamp: number;
    canDelete: boolean;
}

export interface IGramCommentsData
{
    postId: number;
    comments: IGramComment[];
}

/**
 * Olympus plugin reply to `GetGramComments`, `GramComment` and `GramDeleteComment` (header 4855):
 * the full comment list of one post, oldest first. `canDelete` is resolved for the viewer.
 */
export class GramCommentsParser implements IMessageParser
{
    private _data: IGramCommentsData = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const postId = wrapper.readInt();
        const comments: IGramComment[] = [];
        let count = wrapper.readInt();

        while(count > 0)
        {
            comments.push({
                id: wrapper.readInt(),
                userId: wrapper.readInt(),
                username: wrapper.readString(),
                figure: wrapper.readString(),
                message: wrapper.readString(),
                timestamp: wrapper.readInt(),
                canDelete: wrapper.readBoolean()
            });

            count--;
        }

        this._data = { postId, comments };

        return true;
    }

    public get data(): IGramCommentsData
    {
        return this._data;
    }
}
