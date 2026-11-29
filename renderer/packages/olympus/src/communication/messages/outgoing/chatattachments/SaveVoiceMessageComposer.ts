import { IMessageComposer } from '@volt/api';

export const MAX_VOICE_MESSAGE_BYTES = 400 * 1024;

/** int styleId, int length, bytes: the WebM/Opus recording as produced by MediaRecorder. */
export class SaveVoiceMessageComposer implements IMessageComposer<[ number, number, ArrayBuffer ]>
{
    private _data: [ number, number, ArrayBuffer ];

    constructor(styleId: number, recording: ArrayBuffer)
    {
        if(!recording || !recording.byteLength || recording.byteLength > MAX_VOICE_MESSAGE_BYTES)
        {
            throw new Error(`Voice message: invalid recording size ${ recording ? recording.byteLength : 0 } (max ${ MAX_VOICE_MESSAGE_BYTES })`);
        }

        this._data = [ styleId, recording.byteLength, recording ];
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
