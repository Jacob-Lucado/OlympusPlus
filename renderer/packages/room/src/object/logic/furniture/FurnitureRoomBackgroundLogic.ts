import { IRoomObjectModel, RoomObjectVariable } from '@volt/api';
import { CreateLinkEvent } from '@volt/utils';
import { FurnitureRoomBrandingLogic } from './FurnitureRoomBrandingLogic';

export class FurnitureRoomBackgroundLogic extends FurnitureRoomBrandingLogic
{
    private static readonly ROOM_LINK: RegExp = /^room:(\d{1,9})$/;

    constructor()
    {
        super();

        this._hasClickUrl = true;
    }

    protected getAdClickUrl(model: IRoomObjectModel): string
    {
        return model.getValue<string>(RoomObjectVariable.FURNITURE_BRANDING_URL);
    }

    /** A background opens a web address in a new tab, or enters a room when the address reads `room:<id>`. */
    protected handleAdClick(objectId: number, objectType: string, clickUrl: string): void
    {
        const link = (clickUrl ?? '').trim();
        const room = FurnitureRoomBackgroundLogic.ROOM_LINK.exec(link);

        if(room)
        {
            CreateLinkEvent(`navigator/goto/${ room[1] }`);

            return;
        }

        if(/^https?:\/\//i.test(link)) window.open(link, '_blank', 'noopener,noreferrer');
    }
}
