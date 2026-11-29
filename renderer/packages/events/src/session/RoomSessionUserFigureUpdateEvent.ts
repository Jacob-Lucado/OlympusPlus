import { IRoomSession } from '@volt/api';
import { RoomSessionEvent } from './RoomSessionEvent';

export class RoomSessionUserFigureUpdateEvent extends RoomSessionEvent
{
    public static USER_FIGURE: string = 'RSUBE_FIGURE';

    private _roomIndex: number = 0;
    private _figure: string = '';
    private _gender: string = '';
    private _customInfo: string = '';
    private _achievementScore: number;
    private _badgesRank: number;

    constructor(
        session: IRoomSession,
        roomIndex: number,
        figure: string,
        gender: string,
        customInfo: string,
        achievementScore: number,
        badgesRank: number = -1
    )
    {
        super(RoomSessionUserFigureUpdateEvent.USER_FIGURE, session);

        this._roomIndex = roomIndex;
        this._figure = figure;
        this._gender = gender;
        this._customInfo = customInfo;
        this._achievementScore = achievementScore;
        this._badgesRank = badgesRank;
    }

    public get roomIndex(): number
    {
        return this._roomIndex;
    }

    public get figure(): string
    {
        return this._figure;
    }

    public get gender(): string
    {
        return this._gender;
    }

    public get customInfo(): string
    {
        return this._customInfo;
    }

    public get activityPoints(): number
    {
        return this._achievementScore;
    }

    public get badgesRank(): number
    {
        return this._badgesRank;
    }

    // Fields the interface reads that PlusEMU does not send itself; the plugin fills them in.
    private _nickIcon: string = '';
    private _prefixText: string = '';
    private _prefixColor: string = '';
    private _prefixIcon: string = '';
    private _prefixEffect: string = '';
    private _prefixFont: string = '';
    private _displayOrder: string = 'icon-prefix-name';
    private _backgroundId: number | null = null;
    private _standId: number | null = null;
    private _overlayId: number | null = null;
    private _cardBackgroundId: number | null = null;
    private _borderId: number | null = null;

    public get nickIcon(): string
    {
        return this._nickIcon;
    }

    public set nickIcon(value: string)
    {
        this._nickIcon = value;
    }

    public get prefixText(): string
    {
        return this._prefixText;
    }

    public set prefixText(value: string)
    {
        this._prefixText = value;
    }

    public get prefixColor(): string
    {
        return this._prefixColor;
    }

    public set prefixColor(value: string)
    {
        this._prefixColor = value;
    }

    public get prefixIcon(): string
    {
        return this._prefixIcon;
    }

    public set prefixIcon(value: string)
    {
        this._prefixIcon = value;
    }

    public get prefixEffect(): string
    {
        return this._prefixEffect;
    }

    public set prefixEffect(value: string)
    {
        this._prefixEffect = value;
    }

    public get prefixFont(): string
    {
        return this._prefixFont;
    }

    public set prefixFont(value: string)
    {
        this._prefixFont = value;
    }

    public get displayOrder(): string
    {
        return this._displayOrder;
    }

    public set displayOrder(value: string)
    {
        this._displayOrder = value;
    }

    public get backgroundId(): number | null
    {
        return this._backgroundId;
    }

    public set backgroundId(value: number | null)
    {
        this._backgroundId = value;
    }

    public get standId(): number | null
    {
        return this._standId;
    }

    public set standId(value: number | null)
    {
        this._standId = value;
    }

    public get overlayId(): number | null
    {
        return this._overlayId;
    }

    public set overlayId(value: number | null)
    {
        this._overlayId = value;
    }

    public get cardBackgroundId(): number | null
    {
        return this._cardBackgroundId;
    }

    public set cardBackgroundId(value: number | null)
    {
        this._cardBackgroundId = value;
    }

    public get borderId(): number | null
    {
        return this._borderId;
    }

    public set borderId(value: number | null)
    {
        this._borderId = value;
    }
}
