import { IMessageDataWrapper, IMessageParser } from '@volt/api';
import { BadgeLeaderboardRarity } from './BadgeLeaderboardParser';

export interface IBadgeAdminEntry
{
    badgeCode: string;
    ownerCount: number;
    /** Rarity from the owner count; empty while nobody owns the badge. */
    autoRarity: BadgeLeaderboardRarity | '';
    /** Rarity picked by the staff; empty when none. */
    manualRarity: BadgeLeaderboardRarity | '';
}

export interface IBadgeAdminPage
{
    query: string;
    filter: string;
    page: number;
    pages: number;
    total: number;
    uploadEnabled: boolean;
    entries: IBadgeAdminEntry[];
}

const emptyPage = (): IBadgeAdminPage => ({ query: '', filter: '', page: 0, pages: 1, total: 0, uploadEnabled: false, entries: [] });

export class BadgeAdminPageParser implements IMessageParser
{
    private _data: IBadgeAdminPage = emptyPage();

    public flush(): boolean
    {
        this._data = emptyPage();

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const data = emptyPage();

        data.query = wrapper.readString();
        data.filter = wrapper.readString();
        data.page = wrapper.readInt();
        data.pages = wrapper.readInt();
        data.total = wrapper.readInt();
        data.uploadEnabled = wrapper.readBoolean();

        let count = wrapper.readInt();

        while(count-- > 0)
        {
            data.entries.push({
                badgeCode: wrapper.readString(),
                ownerCount: wrapper.readInt(),
                autoRarity: wrapper.readString() as BadgeLeaderboardRarity | '',
                manualRarity: wrapper.readString() as BadgeLeaderboardRarity | ''
            });
        }

        this._data = data;

        return true;
    }

    public get data(): IBadgeAdminPage
    {
        return this._data;
    }
}
