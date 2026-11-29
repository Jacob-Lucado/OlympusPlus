import { HabbiconState } from '@volt/renderer';
import { FC, MouseEvent as ReactMouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { HabbiconEntry, HabbiconOffer, habbiconSpriteStyle, isHabbiconOwned, localizeHabbiconName, localizeWithFallback, useHabbiconCatalog } from '../../../../api';
import { HabbiconFavorite, HabbiconsLogo } from '../../../../assets/images/habbicons';
import { DraggableWindowPosition, LayoutCurrencyIcon, NitroCardContentView, NitroCardHeaderView, NitroCardView } from '../../../../common';

type HabbiconHubViewProps = {
    catalog: ReturnType<typeof useHabbiconCatalog>;
    onClose: () => void;
};

type TabMode = 'all_sets' | 'owned' | 'favourited';

const TABS: { id: TabMode; key: string; fallback: string }[] = [
    { id: 'all_sets', key: 'habbicon_book.tab.all_sets', fallback: 'All sets' },
    { id: 'owned', key: 'habbicon_book.tab.owned', fallback: 'Owned' },
    { id: 'favourited', key: 'habbicon_book.tab.favourited', fallback: 'Favorites' }
];

const Price: FC<{ credits: number; points: number; pointsType: number }> = ({ credits, points, pointsType }) => (
    <span className="habbicon-price">
        {credits > 0 && (
            <span>
                {credits}
                <LayoutCurrencyIcon type={-1} />
            </span>
        )}
        {points > 0 && (
            <span>
                {points}
                <LayoutCurrencyIcon type={pointsType} />
            </span>
        )}
    </span>
);

const hasPrice = (price: { priceCredits: number; priceActivityPoints: number }) => price.priceCredits > 0 || price.priceActivityPoints > 0;

export const HabbiconHubView: FC<HabbiconHubViewProps> = ({ catalog, onClose }) => {
    const { baseUrl, bookSets: sets, states, offers, favoriteIds, toggleFavorite, buy, buyCollection, claim, refresh } = catalog;
    const [tab, setTab] = useState<TabMode>('all_sets');
    const [activeSetId, setActiveSetId] = useState(sets[0]?.id || '');
    const [popupId, setPopupId] = useState(0);
    const popupRef = useRef<HTMLDivElement>(null);
    const ownedSets = useMemo(
        () => sets.map((set) => ({ ...set, entries: set.entries.filter((entry) => isHabbiconOwned(states.get(entry.id))) })),
        [sets, states]
    );
    const ownedCount = ownedSets.reduce((total, set) => total + set.entries.length, 0);
    const completedSets = sets.filter((set) => set.completed).length;
    const activeSet = sets.find((set) => set.id === activeSetId) || sets[0];
    const activeTab = TABS.find((entry) => entry.id === tab);
    const entriesById = useMemo(() => new Map(sets.flatMap((set) => set.entries).map((entry) => [entry.id, entry])), [sets]);
    const favoriteEntries = useMemo(() => favoriteIds.map((id) => entriesById.get(id)).filter(Boolean) as HabbiconEntry[], [entriesById, favoriteIds]);

    // Prices and ownership can change while the book was closed.
    useEffect(() => refresh(), [refresh]);

    useEffect(() => {
        if (!sets.some((set) => set.id === activeSetId) && sets[0]) setActiveSetId(sets[0].id);
    }, [activeSetId, sets]);

    useEffect(() => {
        const onDocumentDown = (event: MouseEvent) => {
            if (popupRef.current && !popupRef.current.contains(event.target as Node)) setPopupId(0);
        };

        document.addEventListener('mousedown', onDocumentDown);

        return () => document.removeEventListener('mousedown', onDocumentDown);
    }, []);

    const onTileClick = (event: ReactMouseEvent, habbiconId: number) => {
        event.stopPropagation();
        setPopupId((current) => (current === habbiconId ? 0 : habbiconId));
    };

    const popupEntry = popupId ? entriesById.get(popupId) : null;
    const popupState = popupEntry ? states.get(popupEntry.id) : undefined;
    const popupOffer: HabbiconOffer | undefined = popupEntry ? offers.get(popupEntry.id) : undefined;
    const isSetReward = (id: number) => sets.some((set) => set.rewardId === id);

    // Why a habbicon the player lacks cannot be bought here.
    const lockedNote = (id: number, state: HabbiconState | undefined, offer: HabbiconOffer | undefined) => {
        if (state === HabbiconState.Reward) return localizeWithFallback('habbicon.locked.reward', 'Not sold. Earn it from hotel events and rewards.');
        if (state === HabbiconState.Unavailable && isSetReward(id)) return localizeWithFallback('habbicon.locked.set_reward', 'Complete the set to unlock this one.');
        if (state === HabbiconState.Unavailable || (state === HabbiconState.NotOwned && !(offer && hasPrice(offer)))) {
            return localizeWithFallback('habbicon.locked.unavailable', 'Not for sale right now.');
        }

        return '';
    };

    const renderTiles = (entries: HabbiconEntry[]) =>
        entries.map((entry) => (
            <button
                className={`habbicon-tile${popupId === entry.id ? ' is-active' : ''}${isHabbiconOwned(states.get(entry.id)) ? '' : ' is-locked'}`}
                key={entry.id}
                title={localizeHabbiconName(entry)}
                type="button"
                onClick={(event) => onTileClick(event, entry.id)}
            >
                <span style={habbiconSpriteStyle(entry, baseUrl)} />
                {favoriteIds.includes(entry.id) && <img alt="" className="habbicon-tile__fav" src={HabbiconFavorite} />}
            </button>
        ));

    return (
        <NitroCardView
            className="habbicon-hub-window ui-flat ui-flat--brand w-[600px] max-w-[95vw]"
            isResizable={false}
            theme="primary-slim"
            uniqueKey="habbicon-hub"
            windowPosition={DraggableWindowPosition.CENTER}
        >
            <NitroCardHeaderView headerText="" onCloseClick={onClose}>
                <div className="ui-brand">
                    <div className="ui-brand__icon">
                        <img alt="" src={HabbiconsLogo} />
                    </div>
                    <div className="ui-brand__copy">
                        <span className="ui-brand__title">{localizeWithFallback('habbicon_book.title', 'Habbicons Collection')}</span>
                        <span className="ui-brand__subtitle">{localizeWithFallback('habbicon_book.subtitle', 'Collect sets and use Habbicons in rooms.')}</span>
                    </div>
                </div>
            </NitroCardHeaderView>
            <div className="habbicon-hub-window__tabs" role="tablist">
                {TABS.map((entry) => (
                    <button
                        aria-selected={tab === entry.id}
                        className={`ui-pill${tab === entry.id ? ' is-active' : ''}`}
                        key={entry.id}
                        role="tab"
                        type="button"
                        onClick={() => setTab(entry.id)}
                    >
                        {localizeWithFallback(entry.key, entry.fallback)}
                    </button>
                ))}
            </div>
            <NitroCardContentView>
                <div className="ui-pane habbicon-hub-window__stats">
                    <div className="habbicon-hub-window__stat">
                        <span className="ui-eyebrow">{localizeWithFallback('habbicons.owned.description', 'Owned habbicons')}</span>
                        <strong>{ownedCount}</strong>
                    </div>
                    <div className="habbicon-hub-window__stat">
                        <span className="ui-eyebrow">{localizeWithFallback('habbicon_book.sets_completed', 'Sets completed')}</span>
                        <strong>{completedSets}</strong>
                    </div>
                </div>
                {tab === 'all_sets' && (
                    <div className="habbicon-hub-window__sets">
                        <div className="habbicon-hub-window__rail has-classic-scrollbar">
                            {sets.map((set) => {
                                const icon = set.entries[0];

                                return (
                                    <button
                                        className={`ui-row ui-row--click${set.id === activeSet?.id ? ' is-active' : ''}`}
                                        key={set.id}
                                        type="button"
                                        onClick={() => {
                                            setActiveSetId(set.id);
                                            setPopupId(0);
                                        }}
                                    >
                                        {icon && <span className="habbicon-hub-window__rail-icon" style={habbiconSpriteStyle(icon, baseUrl)} />}
                                        <span className="ui-row__copy">
                                            <span className="ui-row__title">{set.title}</span>
                                            <span className="ui-row__desc">{`${ownedSets.find((owned) => owned.id === set.id)?.entries.length ?? 0} / ${set.entries.length}`}</span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        {activeSet && (
                            <div className="ui-pane habbicon-hub-window__page">
                                <div className="habbicon-hub-window__page-head">
                                    <span className="ui-pane__title">{activeSet.title}</span>
                                    {!activeSet.completed && hasPrice(activeSet) && (
                                        <button className="ui-pill ui-pill--sm ui-pill--accent" type="button" onClick={() => buyCollection(activeSet.collectionId)}>
                                            {localizeWithFallback('habbicon_book.buy_set', 'Buy set')}
                                            <Price credits={activeSet.priceCredits} points={activeSet.priceActivityPoints} pointsType={activeSet.activityPointType} />
                                        </button>
                                    )}
                                </div>
                                {activeSet.description && <span className="ui-note">{activeSet.description}</span>}
                                <div className="habbicon-grid has-classic-scrollbar">{renderTiles(activeSet.entries)}</div>
                            </div>
                        )}
                    </div>
                )}
                {tab !== 'all_sets' && (
                    <div className="ui-pane habbicon-hub-window__tray has-classic-scrollbar">
                        <span className="ui-pane__title">{localizeWithFallback(activeTab.key, activeTab.fallback)}</span>
                        <span className="ui-note">{localizeWithFallback('habbicon_book.tray.summary', 'Your Habbicons, sorted by set.')}</span>
                        {(tab === 'owned' ? ownedSets : [{ id: 'favourited', title: '', description: '', entries: favoriteEntries }]).map(
                            (set) =>
                                set.entries.length > 0 && (
                                    <section key={set.id}>
                                        {set.title && <span className="ui-eyebrow">{set.title}</span>}
                                        <div className="habbicon-grid">{renderTiles(set.entries)}</div>
                                    </section>
                                )
                        )}
                    </div>
                )}
                {popupEntry && (
                    <div className="habbicon-hub-window__popup" ref={popupRef}>
                        <strong>{localizeHabbiconName(popupEntry)}</strong>
                        {isHabbiconOwned(popupState) && (
                            <button
                                className={`ui-pill ui-pill--sm ${popupState === HabbiconState.Favorite ? 'ui-pill--danger' : 'ui-pill--accent'}`}
                                type="button"
                                onClick={() => toggleFavorite(popupEntry.id)}
                            >
                                {popupState === HabbiconState.Favorite
                                    ? localizeWithFallback('habbicon.favourite.remove', 'Remove from favorites')
                                    : localizeWithFallback('habbicon.favourite.add', 'Add to favorites')}
                            </button>
                        )}
                        {popupState === HabbiconState.Claimable && (
                            <button className="ui-pill ui-pill--sm ui-pill--accent" type="button" onClick={() => claim(popupEntry.id)}>
                                {localizeWithFallback('habbicon.claim', 'Claim')}
                            </button>
                        )}
                        {popupState === HabbiconState.NotOwned && popupOffer && hasPrice(popupOffer) && (
                            <button className="ui-pill ui-pill--sm ui-pill--accent" type="button" onClick={() => buy(popupEntry.id)}>
                                {localizeWithFallback('habbicon.buy', 'Buy')}
                                <Price credits={popupOffer.priceCredits} points={popupOffer.priceActivityPoints} pointsType={popupOffer.activityPointType} />
                            </button>
                        )}
                        {lockedNote(popupEntry.id, popupState, popupOffer) && <span className="ui-note">{lockedNote(popupEntry.id, popupState, popupOffer)}</span>}
                    </div>
                )}
            </NitroCardContentView>
        </NitroCardView>
    );
};
