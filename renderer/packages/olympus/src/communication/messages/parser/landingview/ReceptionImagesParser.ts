import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface IReceptionImages
{
    /** False when the emulator's machine has no hotel view artwork folder to read. */
    available: boolean;
    uploadEnabled: boolean;
    maxBytes: number;
    names: string[];
}

const EMPTY: IReceptionImages = { available: false, uploadEnabled: false, maxBytes: 0, names: [] };

export class ReceptionImagesParser implements IMessageParser
{
    private _data: IReceptionImages = { ...EMPTY, names: [] };

    public flush(): boolean
    {
        this._data = { ...EMPTY, names: [] };

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const available = wrapper.readBoolean();
        const uploadEnabled = wrapper.readBoolean();
        const maxBytes = wrapper.readInt();
        const names: string[] = [];

        for(let count = wrapper.readInt(); count > 0; count--) names.push(wrapper.readString());

        this._data = { available, uploadEnabled, maxBytes, names };

        return true;
    }

    public get data(): IReceptionImages
    {
        return this._data;
    }
}
