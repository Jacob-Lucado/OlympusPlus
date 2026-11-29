import { IMessageDataWrapper, IMessageParser } from '@volt/api';

export interface EmuStatsMemoryPoint
{
    timestampSeconds: number;
    usedMb: number;
    maxMb: number;
}

export interface EmuStatsUser
{
    id: number;
    username: string;
    rank: string;
    credits: number;
    roomId: number;
}

export interface EmuStatsRoom
{
    roomId: number;
    name: string;
    players: number;
    items: number;
}

export interface EmuStatsWiredRoom
{
    roomId: number;
    name: string;
    stacksPerSecond: number;
    heavy: boolean;
}

export interface EmuStatsData
{
    serverTimeSeconds: number;
    uptimeSeconds: number;
    memoryUsedMb: number;
    memoryMaxMb: number;
    memoryAllocatedMb: number;
    cpuLoadPermille: number;
    threads: number;
    players: number;
    peakPlayers: number;
    loadedRooms: number;
    sessions: number;
    peakSessions: number;
    poolActive: number;
    poolIdle: number;
    poolTotal: number;
    poolWaiting: number;
    poolMax: number;
    schedulerQueued: number;
    schedulerActive: number;
    schedulerPoolSize: number;
    schedulerCompleted: number;
    schedulerRunning: boolean;
    gcCollections: number;
    gcTimeMs: number;
    gcCollectionsSinceLastSample: number;
    gcTimeSinceLastSampleMs: number;
    memoryHistory: EmuStatsMemoryPoint[];
    users: EmuStatsUser[];
    rooms: EmuStatsRoom[];
    wiredCapPerSecond: number;
    wired: EmuStatsWiredRoom[];
}

export class EmuStatsParser implements IMessageParser
{
    private _data: EmuStatsData | null;

    public flush(): boolean
    {
        this._data = null;

        return true;
    }

    public parse(wrapper: IMessageDataWrapper): boolean
    {
        if(!wrapper) return false;

        this._data = null;

        if(!wrapper.readBoolean()) return true;

        const data: EmuStatsData = {
            serverTimeSeconds: wrapper.readInt(),
            uptimeSeconds: wrapper.readInt(),
            memoryUsedMb: wrapper.readInt(),
            memoryMaxMb: wrapper.readInt(),
            memoryAllocatedMb: wrapper.readInt(),
            cpuLoadPermille: wrapper.readInt(),
            threads: wrapper.readInt(),
            players: wrapper.readInt(),
            peakPlayers: wrapper.readInt(),
            loadedRooms: wrapper.readInt(),
            sessions: wrapper.readInt(),
            peakSessions: wrapper.readInt(),
            poolActive: wrapper.readInt(),
            poolIdle: wrapper.readInt(),
            poolTotal: wrapper.readInt(),
            poolWaiting: wrapper.readInt(),
            poolMax: wrapper.readInt(),
            schedulerQueued: wrapper.readInt(),
            schedulerActive: wrapper.readInt(),
            schedulerPoolSize: wrapper.readInt(),
            schedulerCompleted: wrapper.readInt(),
            schedulerRunning: wrapper.readBoolean(),
            gcCollections: wrapper.readInt(),
            gcTimeMs: wrapper.readInt(),
            gcCollectionsSinceLastSample: wrapper.readInt(),
            gcTimeSinceLastSampleMs: wrapper.readInt(),
            memoryHistory: [],
            users: [],
            rooms: [],
            wiredCapPerSecond: 0,
            wired: []
        };

        const memoryCount = wrapper.readInt();

        for(let i = 0; i < memoryCount; i++)
        {
            data.memoryHistory.push({
                timestampSeconds: wrapper.readInt(),
                usedMb: wrapper.readInt(),
                maxMb: wrapper.readInt()
            });
        }

        const userCount = wrapper.readInt();

        for(let i = 0; i < userCount; i++)
        {
            data.users.push({
                id: wrapper.readInt(),
                username: wrapper.readString(),
                rank: wrapper.readString(),
                credits: wrapper.readInt(),
                roomId: wrapper.readInt()
            });
        }

        const roomCount = wrapper.readInt();

        for(let i = 0; i < roomCount; i++)
        {
            data.rooms.push({
                roomId: wrapper.readInt(),
                name: wrapper.readString(),
                players: wrapper.readInt(),
                items: wrapper.readInt()
            });
        }

        data.wiredCapPerSecond = wrapper.readInt();

        const wiredCount = wrapper.readInt();

        for(let i = 0; i < wiredCount; i++)
        {
            data.wired.push({
                roomId: wrapper.readInt(),
                name: wrapper.readString(),
                stacksPerSecond: wrapper.readInt(),
                heavy: wrapper.readBoolean()
            });
        }

        this._data = data;

        return true;
    }

    // Null when the emulator refuses: the account lacks the permission.
    public get data(): EmuStatsData | null
    {
        return this._data;
    }
}
