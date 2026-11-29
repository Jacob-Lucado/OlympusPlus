import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HabbiconHubView } from './HabbiconHubView';

vi.mock('@volt/renderer', () => ({ HabbiconState: { NotOwned: 0, Claimable: 1, Owned: 2, Favorite: 3, Unavailable: 4, Reward: 5 } }));

vi.mock('../../../../api', () => ({
    habbiconSpriteStyle: () => ({}),
    isHabbiconOwned: (state: number) => state === 2 || state === 3,
    localizeHabbiconName: (item: { nameKey: string }) => item.nameKey,
    localizeWithFallback: (_key: string, fallback: string) => fallback
}));
vi.mock('../../../../assets/images/habbicons', () => ({ HabbiconFavorite: 'fav.png', HabbiconsLogo: 'logo.png' }));
vi.mock('../../../../common', () => ({
    DraggableWindowPosition: { CENTER: 'center' },
    LayoutCurrencyIcon: ({ type }: { type: number }) => <i className={`currency-${type}`} />,
    NitroCardContentView: ({ children }: { children: any }) => <div>{children}</div>,
    NitroCardHeaderView: ({ children, onCloseClick }: { children: any; onCloseClick: () => void }) => (
        <div>
            {children}
            <button className="close-stub" type="button" onClick={onCloseClick} />
        </div>
    ),
    NitroCardView: ({ children, className }: { children: any; className: string }) => <div className={className}>{children}</div>
}));

const entry = (id: number, nameKey: string) => ({ id, x: 0, y: 0, width: 42, height: 42, dir: -1, name: nameKey, nameKey, category: nameKey.split('_')[0] });
const set = (collectionId: number, title: string, description: string, entries: ReturnType<typeof entry>[], extra: object = {}) => ({
    id: String(collectionId),
    collectionId,
    title,
    description,
    entries,
    completed: false,
    rewardId: 0,
    rewardState: 0,
    priceCredits: 0,
    priceActivityPoints: 0,
    activityPointType: 0,
    ...extra
});
const SETS = [
    set(1, 'Ducks', 'Quack!', [entry(28, 'duck_duck'), entry(29, 'duck_happy'), entry(30, 'duck_sad')], { priceCredits: 15 }),
    set(2, 'Franks', '', [entry(60, 'frank_wave'), entry(61, 'frank_gift')], { completed: true })
];
const OFFERS = new Map([[30, { state: 0, priceCredits: 5, priceActivityPoints: 2, activityPointType: 5 }]]);

const q = (selector: string) => document.querySelector(selector) as HTMLElement;
const all = (selector: string) => [...document.querySelectorAll(selector)] as HTMLElement[];
const tab = (label: string) => all('.habbicon-hub-window__tabs [role="tab"]').find((button) => button.textContent === label);
const tile = (name: string) => q(`.habbicon-tile[title="${name}"]`);
const pill = (label: string) => all('.habbicon-hub-window__popup .ui-pill').find((button) => button.textContent?.startsWith(label));

const show = (states: [number, number][] = [[28, 2], [29, 2], [30, 0], [60, 2], [61, 1]]) => {
    const catalog = {
        baseUrl: '/habbicons/default/',
        bookSets: SETS,
        states: new Map(states),
        offers: OFFERS,
        favoriteIds: states.filter(([, state]) => state === 3).map(([id]) => id),
        toggleFavorite: vi.fn(),
        buy: vi.fn(),
        buyCollection: vi.fn(),
        claim: vi.fn(),
        refresh: vi.fn()
    };
    const onClose = vi.fn();

    render(<HabbiconHubView catalog={catalog as any} onClose={onClose} />);

    return { ...catalog, onClose };
};

afterEach(cleanup);

describe('habbicon Collection window', () => {
    it('is a flat brand window with the three pill tabs, the totals and a fresh list', () => {
        const { onClose, refresh } = show();

        expect(q('.habbicon-hub-window')).toHaveClass('ui-flat', 'ui-flat--brand');
        expect(q('.ui-brand__title').textContent).toBe('Habbicons Collection');
        expect(all('.habbicon-hub-window__tabs [role="tab"]').map((button) => button.textContent)).toEqual(['All sets', 'Owned', 'Favorites']);
        expect(tab('All sets')).toHaveClass('ui-pill', 'is-active');
        expect(all('.habbicon-hub-window__stat strong').map((node) => node.textContent)).toEqual(['3', '1']);
        expect(refresh).toHaveBeenCalledTimes(1);

        fireEvent.click(q('.close-stub'));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('lists every set with what the player owns of it and greys out the rest', () => {
        show();

        expect(all('.habbicon-hub-window__rail .ui-row__title').map((node) => node.textContent)).toEqual(['Ducks', 'Franks']);
        expect(all('.habbicon-hub-window__rail .ui-row__desc').map((node) => node.textContent)).toEqual(['2 / 3', '1 / 2']);
        expect(q('.habbicon-hub-window__page .ui-note').textContent).toBe('Quack!');
        expect(tile('duck_sad')).toHaveClass('is-locked');
        expect(tile('duck_duck')).not.toHaveClass('is-locked');

        fireEvent.click(all('.habbicon-hub-window__rail .ui-row')[1]);

        expect(q('.habbicon-hub-window__page .ui-pane__title').textContent).toBe('Franks');
        expect(all('.habbicon-hub-window__page .habbicon-tile').map((node) => node.title)).toEqual(['frank_wave', 'frank_gift']);
    });

    it('sells a set that is not complete yet', () => {
        const { buyCollection } = show();

        fireEvent.click(q('.habbicon-hub-window__page-head .ui-pill'));
        expect(buyCollection).toHaveBeenCalledWith(1);

        fireEvent.click(all('.habbicon-hub-window__rail .ui-row')[1]);
        expect(q('.habbicon-hub-window__page-head .ui-pill')).toBeNull();
    });

    it('adds an owned habbicon to the favourites', () => {
        const { toggleFavorite } = show();

        fireEvent.click(tile('duck_happy'));

        expect(tile('duck_happy')).toHaveClass('is-active');
        expect(q('.habbicon-hub-window__popup strong').textContent).toBe('duck_happy');
        fireEvent.click(pill('Add to favorites'));
        expect(toggleFavorite).toHaveBeenCalledWith(29);

        fireEvent.mouseDown(document.body);
        expect(q('.habbicon-hub-window__popup')).toBeNull();
    });

    it('marks a favourite on its tile and offers to remove it', () => {
        show([[28, 2], [29, 3]]);

        expect(tile('duck_happy').querySelector('.habbicon-tile__fav')).not.toBeNull();
        expect(tile('duck_duck').querySelector('.habbicon-tile__fav')).toBeNull();

        fireEvent.click(tile('duck_happy'));
        expect(pill('Remove from favorites')).toHaveClass('ui-pill--danger');
    });

    it('sells a habbicon the player lacks with its price, and claims a claimable one', () => {
        const { buy, claim } = show();

        fireEvent.click(tile('duck_sad'));
        expect(pill('Add to favorites')).toBeUndefined();
        expect(q('.habbicon-hub-window__popup .currency--1')).not.toBeNull();
        expect(q('.habbicon-hub-window__popup .currency-5')).not.toBeNull();
        fireEvent.click(pill('Buy'));
        expect(buy).toHaveBeenCalledWith(30);

        fireEvent.click(all('.habbicon-hub-window__rail .ui-row')[1]);
        fireEvent.click(tile('frank_gift'));
        fireEvent.click(pill('Claim'));
        expect(claim).toHaveBeenCalledWith(61);
    });

    it('groups only the owned habbicons by set', () => {
        show();
        fireEvent.click(tab('Owned'));

        expect(all('.habbicon-hub-window__tray .ui-eyebrow').map((node) => node.textContent)).toEqual(['Ducks', 'Franks']);
        expect(all('.habbicon-hub-window__tray .habbicon-tile').map((node) => node.title)).toEqual(['duck_duck', 'duck_happy', 'frank_wave']);
    });

    it('shows only the favourites in their tab', () => {
        show([[60, 3]]);
        fireEvent.click(tab('Favorites'));

        expect(q('.habbicon-hub-window__tray .ui-pane__title').textContent).toBe('Favorites');
        expect(all('.habbicon-hub-window__tray .habbicon-tile').map((node) => node.title)).toEqual(['frank_wave']);
    });
});
