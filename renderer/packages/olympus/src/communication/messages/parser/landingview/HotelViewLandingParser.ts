import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export type HotelViewLandingSlotType = 'bonus' | 'promotion' | 'catalogpromo' | 'catalogpromosmall' | 'expiringcatalogpage' | 'expiringcatalogpagesmall' | 'communitygoal' | 'dailyquest' | 'nextlimitedrarecountdown' | 'achievementcompetition_hall_of_fame' | 'achievementcompetition_prizes' | 'habbotalentspromo' | 'habbowaypromo' | 'safetyquizpromo' | 'habbomoderationpromo';

export interface IHotelViewLandingSlot
{
    id: number;
    enabled: boolean;
    type: HotelViewLandingSlotType;
    title: string;
    body: string;
    imageUrl: string;
    buttonText: string;
    link: string;
    progress: number;
    progressLabel: string;
    configJson: string;
}

export interface IHotelViewLandingScene
{
    backgroundUrl: string;
    leftUrl: string;
    rightUrl: string;
    drapeUrl: string;
    leftX: number;
    leftY: number;
    rightX: number;
    rightY: number;
    drapeX: number;
    drapeY: number;
    hallOfFameX: number;
    hallOfFameY: number;
    leftScale: number;
    rightScale: number;
    drapeScale: number;
    avatarX: number;
    avatarY: number;
    avatarScale: number;
    avatarDirection: number;
    avatarAnimation: string;
    /** JSON array, one entry per Hall of Fame rank: position, scale, facing, animation. '' = the default strip. */
    hallOfFameLayout: string;
    /** JSON array of { from, to, background } time windows in the hotel time zone; '' = no day/night cycle. */
    backgroundSchedule: string;
    /** How many ranks the Hall of Fame shows; 10 when the plugin predates the setting. */
    hallOfFameCount: number;
    hallOfFameEnabled: boolean;
    hallOfFameMode: string;
    hallOfFameCurrencyType: number;
    hallOfFameUsers: IHotelViewHallOfFameUser[];
}

/** Internet-synced hotel clock sent by the plugin; seconds = 0 when the packet predates it. */
export interface IHotelViewClock
{
    /** Unix epoch seconds at the moment the packet was composed. */
    seconds: number;
    /** IANA zone the background schedule is expressed in. */
    timeZone: string;
}

export interface IHotelViewHallOfFameUser
{
    id: number;
    username: string;
    figure: string;
    gender: string;
}

export class HotelViewLandingParser implements IMessageParser
{
    private _canEdit: boolean = false;
    private _scene: IHotelViewLandingScene = { backgroundUrl: '', leftUrl: '', rightUrl: '', drapeUrl: '', leftX: -1, leftY: -1, rightX: -1, rightY: -1, drapeX: -1, drapeY: -1, hallOfFameX: -1, hallOfFameY: -1, hallOfFameEnabled: false, hallOfFameMode: 'latest_registered', hallOfFameCurrencyType: 0, hallOfFameUsers: [], leftScale: 100, rightScale: 100, drapeScale: 100, avatarX: -1, avatarY: -1, avatarScale: 100, avatarDirection: 2, avatarAnimation: '', hallOfFameLayout: '', backgroundSchedule: '', hallOfFameCount: 10 };
    private _slots: IHotelViewLandingSlot[] = [];
    private _clock: IHotelViewClock = { seconds: 0, timeZone: '' };

    public flush(): boolean
    {
        this._canEdit = false;
        this._scene = { backgroundUrl: '', leftUrl: '', rightUrl: '', drapeUrl: '', leftX: -1, leftY: -1, rightX: -1, rightY: -1, drapeX: -1, drapeY: -1, hallOfFameX: -1, hallOfFameY: -1, hallOfFameEnabled: false, hallOfFameMode: 'latest_registered', hallOfFameCurrencyType: 0, hallOfFameUsers: [], leftScale: 100, rightScale: 100, drapeScale: 100, avatarX: -1, avatarY: -1, avatarScale: 100, avatarDirection: 2, avatarAnimation: '', hallOfFameLayout: '', backgroundSchedule: '', hallOfFameCount: 10 };
        this._slots = [];
        this._clock = { seconds: 0, timeZone: '' };

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._canEdit = wrapper.readBoolean();
        this._scene = {
            backgroundUrl: wrapper.readString(),
            leftUrl: wrapper.readString(),
            rightUrl: wrapper.readString(),
            drapeUrl: wrapper.readString(),
            leftX: -1,
            leftY: -1,
            rightX: -1,
            rightY: -1,
            drapeX: -1,
            drapeY: -1,
            hallOfFameX: -1,
            hallOfFameY: -1,
            hallOfFameEnabled: false,
            hallOfFameMode: 'latest_registered',
            hallOfFameCurrencyType: 0,
            hallOfFameUsers: [],
            leftScale: 100,
            rightScale: 100,
            drapeScale: 100,
            avatarX: -1,
            avatarY: -1,
            avatarScale: 100,
            avatarDirection: 2,
            avatarAnimation: '',
            hallOfFameLayout: '',
            backgroundSchedule: '',
            hallOfFameCount: 10
        };

        const count = wrapper.readInt();
        this._slots = [];

        for(let i = 0; i < count; i++)
        {
            this._slots.push({
                id: wrapper.readInt(),
                enabled: wrapper.readBoolean(),
                type: wrapper.readString() as HotelViewLandingSlotType,
                title: wrapper.readString(),
                body: wrapper.readString(),
                imageUrl: wrapper.readString(),
                buttonText: wrapper.readString(),
                link: wrapper.readString(),
                progress: wrapper.readInt(),
                progressLabel: wrapper.readString(),
                configJson: wrapper.readString()
            });
        }

        this._scene.hallOfFameEnabled = wrapper.readBoolean();
        this._scene.hallOfFameMode = wrapper.readString();
        this._scene.hallOfFameCurrencyType = wrapper.readInt();

        const hallOfFameCount = wrapper.readInt();

        for(let i = 0; i < hallOfFameCount; i++)
        {
            this._scene.hallOfFameUsers.push({
                id: wrapper.readInt(),
                username: wrapper.readString(),
                figure: wrapper.readString(),
                gender: wrapper.readString()
            });
        }

        this._scene.leftX = wrapper.readInt();
        this._scene.leftY = wrapper.readInt();
        this._scene.rightX = wrapper.readInt();
        this._scene.rightY = wrapper.readInt();
        this._scene.drapeX = wrapper.readInt();
        this._scene.drapeY = wrapper.readInt();
        this._scene.hallOfFameX = wrapper.readInt();
        this._scene.hallOfFameY = wrapper.readInt();

        // Scales were appended later: a plugin built before them stops here.
        if(wrapper.bytesAvailable)
        {
            this._scene.leftScale = wrapper.readInt();
            this._scene.rightScale = wrapper.readInt();
            this._scene.drapeScale = wrapper.readInt();
        }

        // The own avatar layer came after the scales, same rule.
        if(wrapper.bytesAvailable)
        {
            this._scene.avatarX = wrapper.readInt();
            this._scene.avatarY = wrapper.readInt();
            this._scene.avatarScale = wrapper.readInt();
            this._scene.avatarDirection = wrapper.readInt();
            this._scene.avatarAnimation = wrapper.readString();
        }

        if(wrapper.bytesAvailable) this._scene.hallOfFameLayout = wrapper.readString();

        // Day/night schedule and the clock it is read against, appended last.
        if(wrapper.bytesAvailable)
        {
            this._scene.backgroundSchedule = wrapper.readString();
            this._clock = { seconds: wrapper.readInt(), timeZone: wrapper.readString() };
        }

        // The Hall of Fame size came after the clock, same rule.
        if(wrapper.bytesAvailable) this._scene.hallOfFameCount = wrapper.readInt();

        return true;
    }

    public get canEdit(): boolean { return this._canEdit; }
    public get scene(): IHotelViewLandingScene { return this._scene; }
    public get slots(): IHotelViewLandingSlot[] { return this._slots; }
    public get clock(): IHotelViewClock { return this._clock; }
}
