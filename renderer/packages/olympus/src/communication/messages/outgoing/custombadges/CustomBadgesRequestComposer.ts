import { IMessageComposer } from '@volt/api';

export class CustomBadgesRequestComposer implements IMessageComposer<ConstructorParameters<typeof CustomBadgesRequestComposer>>
{
    private _data: ConstructorParameters<typeof CustomBadgesRequestComposer>;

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
