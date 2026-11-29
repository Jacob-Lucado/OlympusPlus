import { IRoomSession } from '@volt/api';
import { RoomSessionEvent } from './RoomSessionEvent';

export class RoomSessionChatEvent extends RoomSessionEvent
{
    public static CHAT_EVENT: string = 'RSCE_CHAT_EVENT';
    public static FLOOD_EVENT: string = 'RSCE_FLOOD_EVENT';

    public static CHAT_TYPE_SPEAK: number = 0;
    public static CHAT_TYPE_WHISPER: number = 1;
    public static CHAT_TYPE_SHOUT: number = 2;
    public static CHAT_TYPE_RESPECT: number = 3;
    public static CHAT_TYPE_PETRESPECT: number = 4;
    public static CHAT_TYPE_HAND_ITEM_RECEIVED: number = 5;
    public static CHAT_TYPE_PETTREAT: number = 6;
    public static CHAT_TYPE_PETREVIVE: number = 7;
    public static CHAT_TYPE_PET_REBREED_FERTILIZE: number = 8;
    public static CHAT_TYPE_PET_SPEED_FERTILIZE: number = 9;
    public static CHAT_TYPE_MUTE_REMAINING: number = 10;
    // AIR 13 `SpecialSystemChat` (1971): RoomChatHandler.onSpecialSystemChat
    // dispatches chat type 12 with the specialSystemType in extraParam.
    public static CHAT_TYPE_SPECIAL_SYSTEM: number = 12;

    private _objectId: number;
    private _message: string;
    private _chatType: number;
    private _links: string[];
    private _extraParam: number;
    private _style: number;
    private _bubbleWidthOverride: number;
    private _hideUsername: boolean;
    private _location: { x: number; y: number };

    constructor(type: string, session: IRoomSession, objectId: number, message: string, chatType: number, style: number = 0, links: string[] = null, extraParam: number = -1, bubbleWidthOverride: number = -1, hideUsername: boolean = false, location: { x: number; y: number } = null)
    {
        super(type, session);

        this._objectId = objectId;
        this._message = message;
        this._chatType = chatType;
        this._links = links;
        this._extraParam = extraParam;
        this._style = style;
        this._bubbleWidthOverride = bubbleWidthOverride;
        this._hideUsername = hideUsername;
        this._location = location;
    }

    public get objectId(): number
    {
        return this._objectId;
    }

    public get message(): string
    {
        return this._message;
    }

    public get chatType(): number
    {
        return this._chatType;
    }

    public get links(): string[]
    {
        return this._links;
    }

    public get extraParam(): number
    {
        return this._extraParam;
    }

    public get style(): number
    {
        return this._style;
    }

    /** -1 when the message follows the room setting; otherwise 0 wide, 1 normal, 2 thin. */
    public get bubbleWidthOverride(): number
    {
        return this._bubbleWidthOverride;
    }

    public get hideUsername(): boolean
    {
        return this._hideUsername;
    }

    public get location(): { x: number; y: number }
    {
        return this._location;
    }

    // Fields the interface reads that PlusEMU does not send itself; the plugin fills them in.
    private _nickIcon: string = '';
    private _prefixText: string = '';
    private _prefixColor: string = '';
    private _prefixIcon: string = '';
    private _prefixEffect: string = '';
    private _prefixFont: string = '';
    private _displayOrder: string = 'icon-prefix-name';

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
}
