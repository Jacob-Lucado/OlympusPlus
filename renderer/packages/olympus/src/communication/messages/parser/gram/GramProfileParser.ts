import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface IGramProfile
{
    userId: number;
    username: string;
    figure: string;
    motto: string;
    postCount: number;
    followerCount: number;
    followingCount: number;
    followedByMe: boolean;
}

/** Olympus plugin reply (header 4864) to `GetGramProfile` and `GramFollow`: the profile header of one user as the viewer sees it. */
export class GramProfileParser implements IMessageParser
{
    private _data: IGramProfile = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = {
            userId: wrapper.readInt(),
            username: wrapper.readString(),
            figure: wrapper.readString(),
            motto: wrapper.readString(),
            postCount: wrapper.readInt(),
            followerCount: wrapper.readInt(),
            followingCount: wrapper.readInt(),
            followedByMe: wrapper.readBoolean()
        };

        return true;
    }

    public get data(): IGramProfile
    {
        return this._data;
    }
}
