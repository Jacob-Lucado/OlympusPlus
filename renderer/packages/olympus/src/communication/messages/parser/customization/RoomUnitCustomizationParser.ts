import { IMessageDataWrapper, IMessageParser } from '@volt/api';

/** What a room shows around one user: infostand decoration, nick icon, active prefix and their order. */
export interface IRoomUnitCustomization
{
    unitId: number;
    background: number;
    stand: number;
    overlay: number;
    cardBackground: number;
    nickIcon: string;
    prefixText: string;
    prefixColor: string;
    prefixIcon: string;
    prefixEffect: string;
    prefixFont: string;
    displayOrder: string;
    border: number;
}

export class RoomUnitCustomizationParser implements IMessageParser
{
    private _customization: IRoomUnitCustomization = null;

    public flush(): boolean
    {
        this._customization = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._customization = {
            unitId: wrapper.readInt(),
            background: wrapper.readInt(),
            stand: wrapper.readInt(),
            overlay: wrapper.readInt(),
            cardBackground: wrapper.readInt(),
            nickIcon: wrapper.readString(),
            prefixText: wrapper.readString(),
            prefixColor: wrapper.readString(),
            prefixIcon: wrapper.readString(),
            prefixEffect: wrapper.readString(),
            prefixFont: wrapper.readString(),
            displayOrder: wrapper.readString(),
            border: wrapper.readInt()
        };

        return true;
    }

    public get customization(): IRoomUnitCustomization
    {
        return this._customization;
    }
}
