import { IMessageComposer } from '@volt/api';

export class SendChatGifComposer implements IMessageComposer<ConstructorParameters<typeof SendChatGifComposer>>
{
    private _data: ConstructorParameters<typeof SendChatGifComposer>;

    constructor(url: string, styleId: number)
    {
        this._data = [ url, styleId ];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
