import { IMessageComposer } from '@volt/api';

export class DiscordLinkRequestComposer implements IMessageComposer<ConstructorParameters<typeof DiscordLinkRequestComposer>>
{
    private _data: ConstructorParameters<typeof DiscordLinkRequestComposer>;

    constructor(code: string)
    {
        this._data = [ code ];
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
