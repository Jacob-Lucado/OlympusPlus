import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface ICustomBadgeInfo
{
    badgeId: string;
    name: string;
    description: string;
    dateCreated: number;
    dateEdit: number;
}

export const ReadCustomBadge = (wrapper: IMessageDataWrapper): ICustomBadgeInfo =>
{
    const badgeId = wrapper.readString();
    const name = wrapper.readString();
    const description = wrapper.readString();
    const dateCreated = wrapper.readInt();
    const dateEdit = wrapper.readInt();

    return { badgeId, name, description, dateCreated, dateEdit };
};

export class CustomBadgesParser implements IMessageParser
{
    private _max: number = 0;
    private _maxBadgeSizeBytes: number = 0;
    private _price: number = 0;
    private _currencyType: number = -1;
    private _badges: ICustomBadgeInfo[] = [];

    public flush(): boolean
    {
        this._max = 0;
        this._maxBadgeSizeBytes = 0;
        this._price = 0;
        this._currencyType = -1;
        this._badges = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._max = wrapper.readInt();
        this._maxBadgeSizeBytes = wrapper.readInt();
        this._price = wrapper.readInt();
        this._currencyType = wrapper.readInt();

        const count = wrapper.readInt();

        for(let i = 0; i < count; i++) this._badges.push(ReadCustomBadge(wrapper));

        return true;
    }

    public get max(): number
    {
        return this._max;
    }

    public get maxBadgeSizeBytes(): number
    {
        return this._maxBadgeSizeBytes;
    }

    public get price(): number
    {
        return this._price;
    }

    public get currencyType(): number
    {
        return this._currencyType;
    }

    public get badges(): ICustomBadgeInfo[]
    {
        return this._badges;
    }
}
