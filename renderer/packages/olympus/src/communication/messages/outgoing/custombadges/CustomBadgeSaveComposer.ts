import { IMessageComposer } from '@volt/api';

/** An empty badgeId creates a badge, otherwise the badge is replaced. The PNG travels as int length + raw bytes, like the camera. */
export class CustomBadgeSaveComposer implements IMessageComposer<(string | number | ArrayBuffer)[]>
{
    private _data: (string | number | ArrayBuffer)[];

    constructor(badgeId: string, name: string, description: string, png: Uint8Array)
    {
        const bytes = png.buffer.slice(png.byteOffset, png.byteOffset + png.byteLength) as ArrayBuffer;

        this._data = [ badgeId, name, description, png.byteLength, bytes ];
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
