import { IMessageComposer } from '@volt/api';

export class DiscordUnlinkComposer implements IMessageComposer<ConstructorParameters<typeof DiscordUnlinkComposer>>
{
    private _data: ConstructorParameters<typeof DiscordUnlinkComposer>;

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
