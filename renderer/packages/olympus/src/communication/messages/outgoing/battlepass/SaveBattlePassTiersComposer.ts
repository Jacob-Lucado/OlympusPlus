import { IMessageComposer } from '@volt/api';

export interface IBattlePassTierEdit
{
    id: number; // 0 adds the reward
    level: number;
    premium: boolean;
    xpRequired: number;
    rewardType: string;
    amount: number;
    pointsType: number;
    data: string;
}

/* The whole list of a season: the server removes every reward that is not in it. */
export class SaveBattlePassTiersComposer implements IMessageComposer<(number | string)[]>
{
    private _data: (number | string)[];

    constructor(seasonId: number, tiers: IBattlePassTierEdit[])
    {
        const data: (number | string)[] = [ seasonId, tiers.length ];

        for(const tier of tiers)
        {
            data.push(tier.id, tier.level, tier.premium ? 1 : 0, tier.xpRequired, tier.rewardType, tier.amount, tier.pointsType, tier.data);
        }

        this._data = data;
    }

    public getMessageArray(): (number | string)[] { return this._data; }
    public dispose(): void { return; }
}
