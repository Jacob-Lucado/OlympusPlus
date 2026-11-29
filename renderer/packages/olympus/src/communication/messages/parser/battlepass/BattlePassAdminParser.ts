import { IMessageDataWrapper, IMessageParser } from '@volt/api';
import { IBattlePassTaskLevel, readBattlePassTaskLevels } from './BattlePassParser';

export interface IBattlePassAdminTier
{
    id: number;
    level: number;
    premium: boolean;
    xpRequired: number;
    rewardType: string;
    amount: number;
    pointsType: number;
    data: string;
}

export interface IBattlePassAdminTask
{
    id: number;
    type: string;
    title: string;
    description: string;
    levels: IBattlePassTaskLevel[];
}

export interface IBattlePassAdminSeason
{
    id: number;
    name: string;
    description: string;
    startsAt: number;
    endsAt: number;
    tiers: IBattlePassAdminTier[];
    tasks: IBattlePassAdminTask[];
}

export class BattlePassAdminParser implements IMessageParser
{
    public static readonly LOADED = 0;
    public static readonly SAVED = 1;
    public static readonly REJECTED = 2;

    private _result = BattlePassAdminParser.LOADED;
    private _seasons: IBattlePassAdminSeason[] = [];

    public flush(): boolean
    {
        this._result = BattlePassAdminParser.LOADED;
        this._seasons = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._result = wrapper.readInt();

        const seasonCount = wrapper.readInt();
        const seasons: IBattlePassAdminSeason[] = [];

        for(let i = 0; i < seasonCount; i++)
        {
            const id = wrapper.readInt();
            const name = wrapper.readString();
            const description = wrapper.readString();
            const startsAt = wrapper.readInt();
            const endsAt = wrapper.readInt();
            const tierCount = wrapper.readInt();
            const tiers: IBattlePassAdminTier[] = [];

            for(let j = 0; j < tierCount; j++)
            {
                tiers.push({
                    id: wrapper.readInt(),
                    level: wrapper.readInt(),
                    premium: wrapper.readBoolean(),
                    xpRequired: wrapper.readInt(),
                    rewardType: wrapper.readString(),
                    amount: wrapper.readInt(),
                    pointsType: wrapper.readInt(),
                    data: wrapper.readString()
                });
            }

            const taskCount = wrapper.readInt();
            const tasks: IBattlePassAdminTask[] = [];

            for(let j = 0; j < taskCount; j++)
            {
                tasks.push({
                    id: wrapper.readInt(),
                    type: wrapper.readString(),
                    title: wrapper.readString(),
                    description: wrapper.readString(),
                    levels: readBattlePassTaskLevels(wrapper)
                });
            }

            seasons.push({ id, name, description, startsAt, endsAt, tiers, tasks });
        }

        this._seasons = seasons;

        return true;
    }

    public get result(): number { return this._result; }
    public get seasons(): IBattlePassAdminSeason[] { return this._seasons; }
}
