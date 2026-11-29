import { IMessageComposer } from '@volt/api';

/** filter: '' every badge, 'manual' only those with a rarity picked by the staff, 'owned' only those somebody owns. The page is zero-based. */
export class BadgeAdminRequestComposer implements IMessageComposer<ConstructorParameters<typeof BadgeAdminRequestComposer>>
{
    private _data: ConstructorParameters<typeof BadgeAdminRequestComposer>;

    constructor(query: string, filter: string, page: number)
    {
        this._data = [ query, filter, page ];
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
