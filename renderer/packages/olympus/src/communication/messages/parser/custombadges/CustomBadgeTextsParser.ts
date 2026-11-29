import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface ICustomBadgeText
{
    badgeId: string;
    name: string;
    description: string;
}

export class CustomBadgeTextsParser implements IMessageParser
{
    private _texts: ICustomBadgeText[] = [];

    public flush(): boolean
    {
        this._texts = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            const badgeId = wrapper.readString();
            const name = wrapper.readString();
            const description = wrapper.readString();

            this._texts.push({ badgeId, name, description });
        }

        return true;
    }

    public get texts(): ICustomBadgeText[]
    {
        return this._texts;
    }
}
