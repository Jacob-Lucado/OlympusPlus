import { IMessageComposer } from '@volt/api';

export class CustomBadgeTextsRequestComposer implements IMessageComposer<ConstructorParameters<typeof CustomBadgeTextsRequestComposer>>
{
    private _data: ConstructorParameters<typeof CustomBadgeTextsRequestComposer>;

    constructor()
    {
        this._data = [];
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
