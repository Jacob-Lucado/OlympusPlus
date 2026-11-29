import { IMessageComposer } from '@volt/api';

export class ClaimBattlePassTierComposer implements IMessageComposer<number[]>
{
    private _data: number[];

    constructor(level: number, premium: boolean = false)
    {
        this._data = [ level, premium ? 1 : 0 ];
    }

    public dispose(): void
    {
        this._data = null;
    }

    public getMessageArray()
    {
        return this._data;
    }
}
