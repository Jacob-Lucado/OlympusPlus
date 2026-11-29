import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export type BadgeLeaderboardRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythical' | 'unique';

export const BADGE_LEADERBOARD_RARITIES: readonly BadgeLeaderboardRarity[] = [ 'common', 'rare', 'epic', 'legendary', 'mythical', 'unique' ];

export interface IBadgeLeaderboardStat
{
    badgeCode: string;
    ownerCount: number;
    rarity: BadgeLeaderboardRarity;
}

export interface IBadgeLeaderboardEntry
{
    userId: number;
    username: string;
    figure: string;
    score: number;
    rank: number;
}

export interface IBadgeLeaderboardBoard
{
    entries: IBadgeLeaderboardEntry[];
    totalPlayers: number;
    viewerEntry?: IBadgeLeaderboardEntry;
}

export interface IBadgeLeaderboardThresholds
{
    commonMinOwners: number;
    rareMinOwners: number;
    epicMinOwners: number;
    legendaryMinOwners: number;
    mythicalMinOwners: number;
    uniqueOwners: number;
}

export interface IBadgeLeaderboardData
{
    viewerUserId: number;
    badgeStats: IBadgeLeaderboardStat[];
    thresholds: IBadgeLeaderboardThresholds;
    leaderboards: {
        totalBadges: IBadgeLeaderboardBoard;
        achievementLevel: IBadgeLeaderboardBoard;
        rarity: Record<BadgeLeaderboardRarity, IBadgeLeaderboardBoard>;
    };
}

/**
 * Olympus plugin reply to `GetBadgeLeaderboard` (header 9370): badge owner counts with their
 * rarity tier, the tier thresholds, and the ranked boards (total badges, achievement level, one
 * per rarity). Each board carries the viewer's own line when ranked, so the client never has to
 * scan past the top entries for it.
 */
export class BadgeLeaderboardParser implements IMessageParser
{
    private _data: IBadgeLeaderboardData = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const viewerUserId = wrapper.readInt();

        const badgeStats: IBadgeLeaderboardStat[] = [];
        let count = wrapper.readInt();

        while(count > 0)
        {
            badgeStats.push({
                badgeCode: wrapper.readString(),
                ownerCount: wrapper.readInt(),
                rarity: wrapper.readString() as BadgeLeaderboardRarity
            });

            count--;
        }

        const thresholds: IBadgeLeaderboardThresholds = {
            commonMinOwners: wrapper.readInt(),
            rareMinOwners: wrapper.readInt(),
            epicMinOwners: wrapper.readInt(),
            legendaryMinOwners: wrapper.readInt(),
            mythicalMinOwners: wrapper.readInt(),
            uniqueOwners: wrapper.readInt()
        };

        const totalBadges = this.readBoard(wrapper);
        const achievementLevel = this.readBoard(wrapper);
        const rarity = {} as Record<BadgeLeaderboardRarity, IBadgeLeaderboardBoard>;

        for(const key of BADGE_LEADERBOARD_RARITIES) rarity[key] = this.readBoard(wrapper);

        this._data = { viewerUserId, badgeStats, thresholds, leaderboards: { totalBadges, achievementLevel, rarity } };

        return true;
    }

    private readBoard(wrapper: IMessageDataWrapper): IBadgeLeaderboardBoard
    {
        const totalPlayers = wrapper.readInt();
        const entries: IBadgeLeaderboardEntry[] = [];
        let count = wrapper.readInt();

        while(count > 0)
        {
            entries.push(this.readEntry(wrapper));

            count--;
        }

        const board: IBadgeLeaderboardBoard = { entries, totalPlayers };

        if(wrapper.readBoolean()) board.viewerEntry = this.readEntry(wrapper);

        return board;
    }

    private readEntry(wrapper: IMessageDataWrapper): IBadgeLeaderboardEntry
    {
        return {
            userId: wrapper.readInt(),
            username: wrapper.readString(),
            figure: wrapper.readString(),
            score: wrapper.readInt(),
            rank: wrapper.readInt()
        };
    }

    public get data(): IBadgeLeaderboardData
    {
        return this._data;
    }
}
