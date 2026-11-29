import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4860): post one of the owned camera photos; answered with the first feed page. */
export class GramPublishPhotoComposer implements IMessageComposer<ConstructorParameters<typeof GramPublishPhotoComposer>>
{
    private _data: ConstructorParameters<typeof GramPublishPhotoComposer>;

    constructor(itemId: number)
    {
        this._data = [ itemId ];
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
