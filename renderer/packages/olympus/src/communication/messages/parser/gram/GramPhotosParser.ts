import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface IGramPhoto
{
    itemId: number;
    url: string;
    timestamp: number;
}

export interface IGramPhotosData
{
    photos: IGramPhoto[];
}

/**
 * Olympus plugin reply to `GetGramPhotos` (header 4859): the camera photos the user owns as
 * furni, newest first, so one can be posted to the gram without publishing it from the camera.
 */
export class GramPhotosParser implements IMessageParser
{
    private _data: IGramPhotosData = null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const photos: IGramPhoto[] = [];
        let count = wrapper.readInt();

        while(count > 0)
        {
            photos.push({
                itemId: wrapper.readInt(),
                url: wrapper.readString(),
                timestamp: wrapper.readInt()
            });

            count--;
        }

        this._data = { photos };

        return true;
    }

    public get data(): IGramPhotosData
    {
        return this._data;
    }
}
