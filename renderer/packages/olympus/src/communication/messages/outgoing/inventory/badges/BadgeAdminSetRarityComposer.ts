import { IMessageComposer } from '@volt/api';

/** An empty rarity hands the badge back to its owner count. */
export class BadgeAdminSetRarityComposer implements IMessageComposer<ConstructorParameters<typeof BadgeAdminSetRarityComposer>>
{
    private _data: ConstructorParameters<typeof BadgeAdminSetRarityComposer>;

    constructor(badgeCode: string, rarity: string)
    {
        this._data = [ badgeCode, rarity ];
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
