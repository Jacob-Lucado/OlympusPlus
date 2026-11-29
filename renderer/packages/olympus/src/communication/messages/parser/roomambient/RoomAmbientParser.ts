import { IMessageDataWrapper, IMessageParser } from '@volt/api';
import { IRoomAmbient, IRoomAmbientGrade } from '../../../../api/nitro/room/IRoomAmbient';
import { IHotelViewClock } from '../landingview/HotelViewLandingParser';

export class RoomAmbientParser implements IMessageParser
{
    private _ambient: IRoomAmbient;
    private _clock: IHotelViewClock = { seconds: 0, timeZone: '' };

    public flush(): boolean
    {
        this._ambient = null;
        this._clock = { seconds: 0, timeZone: '' };

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        const enabled = (wrapper.readInt() === 1);
        const mode = wrapper.readInt();
        const fixed = this.parseGrade(wrapper);
        const keyframes: IRoomAmbient['keyframes'] = [];

        let count = wrapper.readInt();

        while(count > 0)
        {
            const minute = wrapper.readInt();

            keyframes.push({ minute, ...this.parseGrade(wrapper) });

            count--;
        }

        this._ambient = { enabled, mode, fixed, keyframes };

        // The clock the daily cycle is resolved on, same tail as the landing packet.
        if(wrapper.bytesAvailable) this._clock = { seconds: wrapper.readInt(), timeZone: wrapper.readString() };

        return true;
    }

    private parseGrade(wrapper: IMessageDataWrapper): IRoomAmbientGrade
    {
        return {
            color: wrapper.readInt(),
            brightness: wrapper.readInt(),
            saturation: wrapper.readInt(),
            contrast: wrapper.readInt()
        };
    }

    public get ambient(): IRoomAmbient
    {
        return this._ambient;
    }

    public get clock(): IHotelViewClock
    {
        return this._clock;
    }
}
