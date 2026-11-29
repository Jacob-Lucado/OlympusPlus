import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4861): post a text-only entry; answered with the first feed page. */
export class GramPublishTextComposer implements IMessageComposer<ConstructorParameters<typeof GramPublishTextComposer>>
{
    private _data: ConstructorParameters<typeof GramPublishTextComposer>;

    constructor(message: string)
    {
        this._data = [ message ];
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
