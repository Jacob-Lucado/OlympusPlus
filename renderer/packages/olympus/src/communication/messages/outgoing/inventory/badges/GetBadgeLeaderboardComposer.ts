import { IMessageComposer } from '@volt/api';

/**
 * Olympus plugin request (header 9370) for the badge leaderboard; the viewer is the session
 * user, so the body is empty.
 */
export class GetBadgeLeaderboardComposer implements IMessageComposer<ConstructorParameters<typeof GetBadgeLeaderboardComposer>>
{
    private _data: ConstructorParameters<typeof GetBadgeLeaderboardComposer>;

    constructor()
    {
        this._data = [];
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
