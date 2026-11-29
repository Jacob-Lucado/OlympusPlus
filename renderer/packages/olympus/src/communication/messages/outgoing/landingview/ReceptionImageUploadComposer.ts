import { IMessageComposer } from '@volt/api';

/* A game packet tops out at 417792 bytes, name and lengths included. */
export const RECEPTION_IMAGE_CHUNK_BYTES = 400000;

/** One chunk of a hotel view image: the file's name and total length, where the chunk starts, then int length + raw bytes. */
export class ReceptionImageUploadComposer implements IMessageComposer<(string | number | ArrayBuffer)[]>
{
    private _data: (string | number | ArrayBuffer)[];

    constructor(name: string, totalBytes: number, offset: number, chunk: Uint8Array)
    {
        const bytes = chunk.buffer.slice(chunk.byteOffset, chunk.byteOffset + chunk.byteLength) as ArrayBuffer;

        this._data = [ name, totalBytes, offset, chunk.byteLength, bytes ];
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
