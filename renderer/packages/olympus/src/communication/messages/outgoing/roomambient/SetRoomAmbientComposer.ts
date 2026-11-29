import { IMessageComposer } from '@volt/api';
import { IRoomAmbient, IRoomAmbientGrade } from '../../../../api/nitro/room/IRoomAmbient';

const grade = (value: IRoomAmbientGrade): number[] => [value.color, value.brightness, value.saturation, value.contrast];

export class SetRoomAmbientComposer implements IMessageComposer<number[]>
{
    private _data: number[];

    constructor(ambient: IRoomAmbient)
    {
        this._data = [ambient.enabled ? 1 : 0, ambient.mode, ...grade(ambient.fixed), ambient.keyframes.length];

        for(const keyframe of ambient.keyframes) this._data.push(keyframe.minute, ...grade(keyframe));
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
