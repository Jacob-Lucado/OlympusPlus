import { IMessageDataWrapper, IMessageParser } from '@volt/api';
import { IFurniStyle } from '../../../../api/nitro/room/IFurniStyle';

export interface IFurniStyleEntry extends IFurniStyle
{
    itemId: number;
}

export class FurniStyleParser implements IMessageParser
{
    private _styles: IFurniStyleEntry[];

    public flush(): boolean
    {
        this._styles = [];

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const count = wrapper.readInt();

        for(let i = 0; i < count; i++)
        {
            this._styles.push({
                itemId: wrapper.readInt(),
                alpha: wrapper.readInt(),
                scale: wrapper.readInt(),
                offsetX: wrapper.readInt(),
                offsetY: wrapper.readInt(),
                tint: wrapper.readInt()
            });
        }

        return true;
    }

    public get styles(): IFurniStyleEntry[]
    {
        return this._styles;
    }
}
