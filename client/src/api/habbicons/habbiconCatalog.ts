import {
    BuyHabbiconCollectionComposer,
    BuyHabbiconComposer,
    ClaimHabbiconComposer,
    FavoriteHabbiconComposer,
    GetHabbiconShopDataComposer,
    HabbiconShopDataEvent,
    HabbiconState,
    UnfavoriteHabbiconComposer,
    UserHabbiconsEvent,
    UserHabbiconStatusChangedEvent
} from '@volt/renderer';
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useMessageEvent } from '../../hooks/events/useMessageEvent';
import { GetConfigurationValue } from '../nitro/GetConfigurationValue';
import { SendMessageComposer } from '../nitro/SendMessageComposer';
import { BrandText } from '../nitro/HotelName';
import { localizeWithFallback } from '../utils/localizeWithFallback';

export type HabbiconEntry = {
    id: number;
    x: number;
    y: number;
    width: number;
    height: number;
    dir: number;
    name: string;
    nameKey: string;
    category: string;
};

export type HabbiconSet = {
    id: string;
    title: string;
    description: string;
    entries: HabbiconEntry[];
};

/** A habbicon as the emulator sells it: who owns it and what it costs. */
export type HabbiconOffer = {
    state: HabbiconState;
    priceCredits: number;
    priceActivityPoints: number;
    activityPointType: number;
};

/** A set of the habbicon book, with every habbicon in it, owned or not. */
export type HabbiconBookSet = HabbiconSet & {
    collectionId: number;
    completed: boolean;
    rewardId: number;
    rewardState: HabbiconState;
    priceCredits: number;
    priceActivityPoints: number;
    activityPointType: number;
};

type HabbiconServerCollection = Omit<HabbiconBookSet, 'id' | 'title' | 'description' | 'entries'> & { name: string; ids: number[] };

type HabbiconServerState = {
    loaded: boolean;
    states: ReadonlyMap<number, HabbiconState>;
    offers: ReadonlyMap<number, HabbiconOffer>;
    collections: HabbiconServerCollection[];
    recentIds: number[];
};

export const isHabbiconOwned = (state: HabbiconState | undefined) => state === HabbiconState.Owned || state === HabbiconState.Favorite;

export const HABBICON_CELL_SIZE = 42;
export const HABBICON_GRID_COLUMNS = 5;
export const HABBICON_RECENT_LIMIT = 10;

export const getHabbiconsBaseUrl = () => {
    const root = GetConfigurationValue<string>('habbicons.asset.root', '');
    const hash = GetConfigurationValue<string>('habbicons.asset.hash', '');

    if (!root) return '';

    const cleanRoot = root.endsWith('/') ? root : `${root}/`;

    if (hash && hash.length) return `${cleanRoot}${hash}/`;

    return cleanRoot;
};

export const formatHabbiconName = (nameKey: string, id: number) => {
    if (!nameKey) return `${BrandText('Habbicon')} ${id}`;

    return nameKey
        .split('_')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
};

export const localizeHabbiconName = (entry: HabbiconEntry) =>
    localizeWithFallback(`habbicon_${entry.nameKey}_name`, formatHabbiconName(entry.nameKey, entry.id));

export const localizeHabbiconSetTitle = (category: string) =>
    localizeWithFallback(`habbicon_collection_${category}_name`, category.charAt(0).toUpperCase() + category.slice(1));

export const localizeHabbiconSetDescription = (category: string) =>
    localizeWithFallback(`habbicon_collection_${category}_description`, localizeWithFallback(`habbicon_collection_${category}_desc`, ''));

const getCategory = (name: string) => {
    const prefix = (name || '').split('_')[0];

    return prefix || 'habbicons';
};

export const habbiconSpriteStyle = (entry: HabbiconEntry, baseUrl: string) => ({
    width: entry.width,
    height: entry.height,
    backgroundImage: `url(${baseUrl}habbicons_spritesheet.png)`,
    backgroundPosition: `-${entry.x}px -${entry.y}px`
});

export const padHabbiconRow = <T>(entries: T[]): (T | null)[] => {
    const remainder = entries.length % HABBICON_GRID_COLUMNS;

    if (!remainder) return entries;

    return [...entries, ...Array.from({ length: HABBICON_GRID_COLUMNS - remainder }, () => null)];
};

// The emulator owns the list: which habbicons a player has, the favourites and the recent ones. Every picker shares it.
let serverState: HabbiconServerState = { loaded: false, states: new Map(), offers: new Map(), collections: [], recentIds: [] };
let requestedAt = 0;
const listeners = new Set<() => void>();

const setServerState = (next: Partial<HabbiconServerState>) => {
    serverState = { ...serverState, ...next };
    listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => listeners.delete(listener);
};

const requestShopData = () => {
    if (Date.now() - requestedAt < 30_000) return;

    requestedAt = Date.now();
    SendMessageComposer(new GetHabbiconShopDataComposer());
};

export const resetHabbiconServerState = () => {
    requestedAt = 0;
    serverState = { loaded: false, states: new Map(), offers: new Map(), collections: [], recentIds: [] };
};

export const useHabbiconCatalog = () => {
    const enabled = GetConfigurationValue<boolean>('habbicons.enabled', false);
    const baseUrl = getHabbiconsBaseUrl();
    const [entries, setEntries] = useState<HabbiconEntry[]>([]);
    const server = useSyncExternalStore(subscribe, () => serverState);

    useMessageEvent<HabbiconShopDataEvent>(HabbiconShopDataEvent, (event) => {
        const parser = event.getParser();
        const states = new Map(serverState.states);
        const offers = new Map<number, HabbiconOffer>();

        for (const collection of parser.collections) {
            for (const item of collection.habbicons) {
                states.set(item.habbiconId, item.state);
                offers.set(item.habbiconId, {
                    state: item.state,
                    priceCredits: item.priceCredits,
                    priceActivityPoints: item.priceActivityPoints,
                    activityPointType: item.activityPointType
                });
            }
        }

        setServerState({
            loaded: true,
            states,
            offers,
            collections: parser.collections.map((collection) => ({
                collectionId: collection.collectionId,
                name: collection.name,
                completed: collection.completed,
                rewardId: collection.rewardHabbiconId,
                rewardState: collection.rewardState,
                priceCredits: collection.priceCredits,
                priceActivityPoints: collection.priceActivityPoints,
                activityPointType: collection.activityPointType,
                ids: collection.habbicons.map((item) => item.habbiconId)
            }))
        });
    });

    useMessageEvent<UserHabbiconsEvent>(UserHabbiconsEvent, (event) => {
        const parser = event.getParser();
        const states = new Map(serverState.states);

        // The list holds only the habbicons the player has something of: any other one is back to not owned.
        for (const [id, state] of states) if (isHabbiconOwned(state) || state === HabbiconState.Claimable) states.set(id, HabbiconState.NotOwned);
        for (const item of parser.habbicons) states.set(item.habbiconId, item.habbiconState);

        setServerState({ states, recentIds: parser.recentHabbiconIds.slice(0, HABBICON_RECENT_LIMIT) });
    });

    useMessageEvent<UserHabbiconStatusChangedEvent>(UserHabbiconStatusChangedEvent, (event) => {
        const parser = event.getParser();
        const states = new Map(serverState.states);

        states.set(parser.habbiconId, parser.habbiconState);
        setServerState({ states });
    });

    useEffect(() => {
        if (enabled) requestShopData();
    }, [enabled]);

    useEffect(() => {
        if (!enabled || !baseUrl) return;

        let disposed = false;

        void (async () => {
            try {
                const response = await fetch(`${baseUrl}habbicons.json`);

                if (!response.ok) return;

                const data = await response.json();
                const nextEntries = (Array.isArray(data?.habbicons) ? data.habbicons : [])
                    .map((entry: any) => {
                        const id = Number(entry?.id);
                        const nameKey = String(entry?.name || '');

                        return {
                            id,
                            x: Number(entry?.x) || 0,
                            y: Number(entry?.y) || 0,
                            width: Number(entry?.width) || HABBICON_CELL_SIZE,
                            height: Number(entry?.height) || HABBICON_CELL_SIZE,
                            dir: Number(entry?.dir) || 0,
                            name: formatHabbiconName(nameKey, id),
                            nameKey,
                            category: getCategory(nameKey)
                        } as HabbiconEntry;
                    })
                    .filter((entry: HabbiconEntry) => entry.id > 0);

                if (!disposed) setEntries(nextEntries);
            } catch {
                if (!disposed) setEntries([]);
            }
        })();

        return () => {
            disposed = true;
        };
    }, [enabled, baseUrl]);

    const entriesById = useMemo(() => new Map(entries.map((entry) => [entry.id, entry])), [entries]);

    // The book lists the emulator's sets in its order. A habbicon the sprite sheet lacks cannot be drawn, so it is left out.
    const bookSets = useMemo<HabbiconBookSet[]>(
        () =>
            server.collections.map((collection) => ({
                ...collection,
                id: String(collection.collectionId),
                title: localizeHabbiconSetTitle(collection.name),
                description: localizeHabbiconSetDescription(collection.name),
                entries: collection.ids.map((id) => entriesById.get(id)).filter(Boolean) as HabbiconEntry[]
            })),
        [server.collections, entriesById]
    );

    const ownedEntries = useMemo(() => entries.filter((entry) => isHabbiconOwned(server.states.get(entry.id))), [entries, server.states]);

    // The pickers only offer what the emulator lets the player use.
    const sets = useMemo<HabbiconSet[]>(
        () =>
            bookSets
                .map((set) => ({ ...set, entries: set.entries.filter((entry) => isHabbiconOwned(server.states.get(entry.id))) }))
                .filter((set) => set.entries.length > 0),
        [bookSets, server.states]
    );

    const favoriteIds = useMemo(() => [...server.states].filter(([, state]) => state === HabbiconState.Favorite).map(([id]) => id), [server.states]);

    const noteUsed = useCallback((habbiconId: number) => {
        if (!isHabbiconOwned(serverState.states.get(habbiconId))) return;

        setServerState({ recentIds: [habbiconId, ...serverState.recentIds.filter((id) => id !== habbiconId)].slice(0, HABBICON_RECENT_LIMIT) });
    }, []);

    const toggleFavorite = useCallback((habbiconId: number) => {
        const state = serverState.states.get(habbiconId);

        if (state === HabbiconState.Favorite) SendMessageComposer(new UnfavoriteHabbiconComposer(habbiconId));
        else if (state === HabbiconState.Owned) SendMessageComposer(new FavoriteHabbiconComposer(habbiconId));
    }, []);

    const buy = useCallback((habbiconId: number) => SendMessageComposer(new BuyHabbiconComposer(habbiconId)), []);
    const buyCollection = useCallback((collectionId: number) => SendMessageComposer(new BuyHabbiconCollectionComposer(collectionId)), []);
    const claim = useCallback((habbiconId: number) => SendMessageComposer(new ClaimHabbiconComposer(habbiconId)), []);
    const refresh = useCallback(() => {
        requestedAt = 0;
        requestShopData();
    }, []);

    return {
        enabled,
        baseUrl,
        loaded: server.loaded,
        entries: ownedEntries,
        allEntries: entries,
        sets,
        bookSets,
        states: server.states,
        offers: server.offers,
        recentIds: server.recentIds,
        favoriteIds,
        noteUsed,
        toggleFavorite,
        buy,
        buyCollection,
        claim,
        refresh
    };
};
