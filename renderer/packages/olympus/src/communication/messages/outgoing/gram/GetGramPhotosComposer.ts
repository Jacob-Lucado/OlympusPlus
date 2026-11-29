import { IMessageComposer } from '@volt/api';

/** Olympus plugin request (header 4858): the camera photos the user owns; answered with GramPhotos. */
export class GetGramPhotosComposer implements IMessageComposer<ConstructorParameters<typeof GetGramPhotosComposer>>
{
    private _data: ConstructorParameters<typeof GetGramPhotosComposer>;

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
