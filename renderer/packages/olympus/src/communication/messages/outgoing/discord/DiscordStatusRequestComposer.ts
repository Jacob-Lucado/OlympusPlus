import { IMessageComposer } from '@volt/api';

export class DiscordStatusRequestComposer implements IMessageComposer<ConstructorParameters<typeof DiscordStatusRequestComposer>>
{
    private _data: ConstructorParameters<typeof DiscordStatusRequestComposer>;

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
