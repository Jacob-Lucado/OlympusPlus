import { IMessageComposer } from '@volt/api';

export interface IBattlePassSeasonEdit
{
    id: number; // 0 creates the season
    name: string;
    description: string;
    startsAt: number;
    endsAt: number;
}

export class SaveBattlePassSeasonComposer implements IMessageComposer<(number | string)[]>
{
    private _data: (number | string)[];

    constructor(season: IBattlePassSeasonEdit)
    {
        this._data = [ season.id, season.name, season.description, season.startsAt, season.endsAt ];
    }

    public getMessageArray(): (number | string)[] { return this._data; }
    public dispose(): void { return; }
}
