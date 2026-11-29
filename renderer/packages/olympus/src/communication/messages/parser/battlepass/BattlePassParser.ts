import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface IBattlePassTier
{
    level: number;
    premium: boolean;   // the extra track, claimable only by a premium user
    xpRequired: number;
    rewardType: string; // credits | pixels | points | badge | furni
    amount: number;
    pointsType: number; // currency type when rewardType === 'points'
    data: string;       // badge code (badge), items_base name (furni), else ''
    claimable: boolean;
    claimed: boolean;
}

export interface IBattlePassTaskLevel
{
    goal: number;
    points: number;
}

export interface IBattlePassTask
{
    id: number;
    type: string;       // visit_rooms | chat | dance | wave | respect | purchase
    title: string;
    description: string;
    progress: number;   // never past the last level's goal
    levels: IBattlePassTaskLevel[];
}

export interface IBattlePassState
{
    active: boolean;
    seasonId: number;
    name: string;
    description: string;
    endsAt: number;
    xp: number;
    loginDays: number;
    onlineMinutes: number;
    xpPerLogin: number;
    xpPerHour: number;
    premium: boolean;
    tiers: IBattlePassTier[];
    tasks: IBattlePassTask[];
}

export const readBattlePassTaskLevels = (wrapper: IMessageDataWrapper): IBattlePassTaskLevel[] =>
{
    const count = wrapper.readInt();
    const levels: IBattlePassTaskLevel[] = [];

    for(let i = 0; i < count; i++) levels.push({ goal: wrapper.readInt(), points: wrapper.readInt() });

    return levels;
};

export class BattlePassParser implements IMessageParser
{
    private _state: IBattlePassState = null;

    public flush(): boolean
    {
        this._state = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const active = wrapper.readBoolean();

        if(!active)
        {
            this._state = { active, seasonId: 0, name: '', description: '', endsAt: 0, xp: 0, loginDays: 0, onlineMinutes: 0, xpPerLogin: 0, xpPerHour: 0, premium: false, tiers: [], tasks: [] };

            return true;
        }

        const seasonId = wrapper.readInt();
        const name = wrapper.readString();
        const description = wrapper.readString();
        const endsAt = wrapper.readInt();
        const xp = wrapper.readInt();
        const loginDays = wrapper.readInt();
        const onlineMinutes = wrapper.readInt();
        const xpPerLogin = wrapper.readInt();
        const xpPerHour = wrapper.readInt();
        const premium = wrapper.readBoolean();
        const tierCount = wrapper.readInt();
        const tiers: IBattlePassTier[] = [];

        for(let i = 0; i < tierCount; i++)
        {
            tiers.push({
                level: wrapper.readInt(),
                premium: wrapper.readBoolean(),
                xpRequired: wrapper.readInt(),
                rewardType: wrapper.readString(),
                amount: wrapper.readInt(),
                pointsType: wrapper.readInt(),
                data: wrapper.readString(),
                claimable: wrapper.readBoolean(),
                claimed: wrapper.readBoolean()
            });
        }

        const taskCount = wrapper.readInt();
        const tasks: IBattlePassTask[] = [];

        for(let i = 0; i < taskCount; i++)
        {
            tasks.push({
                id: wrapper.readInt(),
                type: wrapper.readString(),
                title: wrapper.readString(),
                description: wrapper.readString(),
                progress: wrapper.readInt(),
                levels: readBattlePassTaskLevels(wrapper)
            });
        }

        this._state = { active, seasonId, name, description, endsAt, xp, loginDays, onlineMinutes, xpPerLogin, xpPerHour, premium, tiers, tasks };

        return true;
    }

    public get state(): IBattlePassState { return this._state; }
}
