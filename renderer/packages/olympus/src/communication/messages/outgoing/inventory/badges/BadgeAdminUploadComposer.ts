import { IMessageComposer } from '@volt/api';

/** The PNG travels as int length + raw bytes, like the custom badge save. */
export class BadgeAdminUploadComposer implements IMessageComposer<(string | number | ArrayBuffer)[]>
{
    private _data: (string | number | ArrayBuffer)[];

    constructor(badgeCode: string, png: Uint8Array)
    {
        const bytes = png.buffer.slice(png.byteOffset, png.byteOffset + png.byteLength) as ArrayBuffer;

        this._data = [ badgeCode, png.byteLength, bytes ];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        this._data = [];
    }
}
