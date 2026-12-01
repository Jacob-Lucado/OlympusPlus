import { GuestPromptEvent, GuestStatusEvent } from '@volt/renderer';
import { FC, useEffect, useState, useSyncExternalStore } from 'react';
import { GetConfigurationValue, localizeWithFallback } from '../../api';
import { useMessageEvent } from '../../hooks';

interface GuestPrompt
{
    reason: string;
    detail: string;
}

interface PromptCopy
{
    icon: string;
    title: string;
    body: string;
}

// What each prompt says. %credits%, %time% and %badge% are filled in when it is shown.
const PROMPTS: Record<string, PromptCopy> = {
    welcome: { icon: '👋', title: 'Welcome! You are in as a guest', body: 'Look around, chat and visit rooms for the next %time%. When you want your own room, friends or rewards, save your progress with a free account. You keep everything you did.' },
    room: { icon: '🏠', title: 'Build your own room', body: 'Guests can visit any room, but your own room needs a free account. Make one and start building right away.' },
    trade: { icon: '🤝', title: 'Trading is for members', body: 'Trades move real furni, so they need an account. Sign up free and start trading.' },
    catalog: { icon: '🛍️', title: 'Shopping needs an account', body: 'Members start with %credits% credits to spend in the catalog. Sign up free and they are yours.' },
    gift: { icon: '🎁', title: 'Sending gifts is for members', body: 'Make a free account to send gifts to your friends.' },
    group: { icon: '🛡️', title: 'Start your own group', body: 'Groups need an account so they stick around. Sign up free and start one.' },
    marketplace: { icon: '🏷️', title: 'The marketplace is for members', body: 'Buy and sell rares with a free account.' },
    friends: { icon: '💬', title: 'Keep your friends', body: 'Friends you add as a guest would vanish when your visit ends. Make a free account and they stay.' },
    photo: { icon: '📸', title: 'Save your photos', body: 'Photos are kept on your account. Sign up free to buy and publish them.' },
    voucher: { icon: '🎟️', title: 'Vouchers are for members', body: 'Make a free account to redeem your voucher.' },
    name: { icon: '✏️', title: 'Pick your own name', body: 'You choose your name when you save your account. Guest names are only for the visit.' },
    wardrobe: { icon: '👕', title: 'Save your outfits', body: 'Your wardrobe is kept on your account. Sign up free to save outfits.' },
    club: { icon: '⭐', title: 'Habbo Club is for members', body: 'Make a free account first, then join the club.' },
    style: { icon: '✨', title: 'Stand out with a prefix', body: 'Prefixes and name icons belong to your account. Sign up free to get yours.' },
    wheel: { icon: '🎡', title: 'Spin the wheel', body: 'The fortune wheel hands out prizes to members. Sign up free and spin it every day.' },
    battlepass: { icon: '🏆', title: 'Claim your rewards', body: 'Your Battle Pass rewards are waiting. Make a free account to claim them.' },
    gram: { icon: '🖼️', title: 'Post on Gram', body: 'Make a free account to share posts and comments with the hotel.' },
    badges: { icon: '🎖️', title: 'Make your own badges', body: 'Custom badges belong to your account. Sign up free to make one.' },
    voice: { icon: '🎙️', title: 'Voice messages are for members', body: 'Make a free account to send voice messages.' },
    achievement: { icon: '🥇', title: 'You earned a badge!', body: 'Nice work! Guest badges are deleted when your visit ends. Save your progress to keep it.' },
    time: { icon: '⏳', title: 'Your visit is running out', body: '%time% left. Save your progress now so nothing gets deleted.' },
    nudge: { icon: '🎉', title: 'Having fun?', body: 'Make it permanent. A free account keeps your look, badges and progress, and gives you %credits% credits to start.' },
    expired: { icon: '👋', title: 'Your guest visit is over', body: 'Thanks for stopping by! Create a free account to keep playing.' }
};

const pad = (value: number): string => String(value).padStart(2, '0');

const formatTime = (seconds: number): string =>
{
    const left = Math.max(0, Math.floor(seconds));
    const hours = Math.floor(left / 3600);
    const minutes = Math.floor((left % 3600) / 60);

    return hours > 0 ? `${ hours }:${ pad(minutes) }:${ pad(left % 60) }` : `${ minutes }:${ pad(left % 60) }`;
};

const describeTime = (seconds: number): string =>
{
    const minutes = Math.max(1, Math.round(seconds / 60));

    if (minutes < 60) return `${ minutes } ${ minutes === 1 ? 'minute' : 'minutes' }`;

    const hours = Math.round(minutes / 60);

    return `${ hours } ${ hours === 1 ? 'hour' : 'hours' }`;
};

const siteUrl = (path: string): string =>
{
    const prefix = GetConfigurationValue<string>('url.prefix', '').replace(/\/$/, '');

    return prefix + path;
};

// The guest leaves the hotel for the site, so the whole window goes, not just the client frame.
const openSite = (path: string): void =>
{
    try
    {
        (window.top ?? window).location.href = siteUrl(path);
    }
    catch
    {
        window.location.href = siteUrl(path);
    }
};

const welcomeKey = (endsAt: number): string => `guest.welcomed.${ Math.round(endsAt / 60000) }`;

const wasWelcomed = (endsAt: number): boolean =>
{
    try
    {
        return window.localStorage.getItem(welcomeKey(endsAt)) === '1';
    }
    catch
    {
        return false;
    }
};

const rememberWelcome = (endsAt: number): void =>
{
    try
    {
        window.localStorage.setItem(welcomeKey(endsAt), '1');
    }
    catch
    {
        // Without storage the welcome may show again on the next login, which is harmless.
    }
};

interface GuestState
{
    endsAt: number;
    claimPath: string;
    startCredits: number;
    prompt: GuestPrompt;
}

let guestState: GuestState = { endsAt: 0, claimPath: '/guest/claim', startCredits: 0, prompt: null };
const listeners = new Set<() => void>();

const setGuestState = (next: Partial<GuestState>): void =>
{
    guestState = { ...guestState, ...next };
    listeners.forEach(listener => listener());
};

const subscribe = (listener: () => void): (() => void) =>
{
    listeners.add(listener);

    return () => listeners.delete(listener);
};

/**
 * Listens for guest visits from the moment the client starts. The status comes right after login, before the hotel
 * interface is shown, so the app calls this and the view reads what it heard.
 */
export const useGuestModeEvents = (): void =>
{
    useMessageEvent<GuestStatusEvent>(GuestStatusEvent, (event) =>
    {
        const parser = event.getParser();

        if (!parser) return;

        const endsAt = Date.now() + (parser.secondsLeft * 1000);
        const welcome = !wasWelcomed(endsAt);

        if (welcome) rememberWelcome(endsAt);

        setGuestState({
            endsAt,
            claimPath: parser.claimPath || '/guest/claim',
            startCredits: parser.startCredits,
            prompt: welcome ? { reason: 'welcome', detail: '' } : guestState.prompt
        });
    });

    useMessageEvent<GuestPromptEvent>(GuestPromptEvent, (event) =>
    {
        const parser = event.getParser();

        if (!parser) return;

        setGuestState({
            endsAt: Date.now() + (parser.secondsLeft * 1000),
            prompt: (guestState.prompt?.reason === 'expired') ? guestState.prompt : { reason: parser.reason, detail: parser.detail }
        });
    });
};

/**
 * Guest visits: a countdown that stays on screen, a welcome the first time, and a card that explains why to make an
 * account whenever the server holds the guest back or finds a good moment. Nothing renders for members.
 */
export const GuestModeView: FC<{}> = () =>
{
    const { endsAt, claimPath, startCredits, prompt } = useSyncExternalStore(subscribe, () => guestState);
    const [ now, setNow ] = useState(() => Date.now());
    const setPrompt = (next: GuestPrompt): void => setGuestState({ prompt: next });

    useEffect(() =>
    {
        if (!endsAt) return;

        const timer = window.setInterval(() => setNow(Date.now()), 1000);

        return () => window.clearInterval(timer);
    }, [ endsAt ]);

    if (!endsAt) return null;

    const secondsLeft = Math.max(0, (endsAt - now) / 1000);
    const urgency = secondsLeft <= 300 ? 'is-urgent' : secondsLeft <= 900 ? 'is-soon' : '';
    const expired = prompt?.reason === 'expired';
    const copy = prompt ? (PROMPTS[prompt.reason] ?? PROMPTS.nudge) : null;
    const fill = (text: string): string => text
        .replace('%credits%', startCredits.toLocaleString('en-US'))
        .replace('%time%', describeTime(secondsLeft))
        .replace('%badge%', prompt?.detail ?? '');
    const text = (part: 'title' | 'body'): string => fill(localizeWithFallback(`guest.prompt.${ prompt.reason }.${ part }`, copy[part]));
    const join = () => openSite(expired ? '/register' : claimPath);

    return (
        <>
            <div className={ `guest-mode-pill ${ urgency }` } role="status">
                <span className="guest-mode-pill__clock" aria-hidden="true">⏳</span>
                <span className="guest-mode-pill__label">{ localizeWithFallback('guest.pill.label', 'Guest visit') }</span>
                <strong className="guest-mode-pill__time">{ formatTime(secondsLeft) }</strong>
                <button type="button" className="guest-mode-pill__cta" onClick={ () => openSite(claimPath) }>
                    { localizeWithFallback('guest.pill.cta', 'Save my progress') }
                </button>
            </div>

            { prompt && copy &&
                <div className="guest-mode-overlay" onClick={ (event) => !expired && event.target === event.currentTarget && setPrompt(null) }>
                    <div className="guest-mode-card" role="dialog" aria-modal="true" aria-labelledby="guest-mode-title">
                        <div className="guest-mode-card__icon" aria-hidden="true">{ copy.icon }</div>
                        <h2 id="guest-mode-title" className="guest-mode-card__title">{ text('title') }</h2>
                        <p className="guest-mode-card__body">{ text('body') }</p>

                        { prompt.reason === 'achievement' && prompt.detail &&
                            <img className="guest-mode-card__badge" alt="" src={ `${ GetConfigurationValue<string>('badge.asset.url', '').replace('%badgename%', prompt.detail) }` } /> }

                        { !expired &&
                            <ul className="guest-mode-card__perks">
                                <li>{ localizeWithFallback('guest.perk.keep', 'Keep your look, badges and achievements') }</li>
                                <li>{ fill(localizeWithFallback('guest.perk.credits', '%credits% credits to start')) }</li>
                                <li>{ localizeWithFallback('guest.perk.rooms', 'Your own rooms, friends and trades') }</li>
                            </ul> }

                        <div className="guest-mode-card__actions">
                            <button type="button" className="guest-mode-card__primary" onClick={ join }>
                                { expired
                                    ? localizeWithFallback('guest.cta.register', 'Create my free account')
                                    : localizeWithFallback('guest.cta.claim', 'Save my progress') }
                            </button>

                            { !expired &&
                                <button type="button" className="guest-mode-card__secondary" onClick={ () => setPrompt(null) }>
                                    { prompt.reason === 'welcome'
                                        ? localizeWithFallback('guest.cta.explore', 'Look around first')
                                        : localizeWithFallback('guest.cta.later', 'Maybe later') }
                                </button> }
                        </div>

                        { !expired &&
                            <p className="guest-mode-card__time">
                                { fill(localizeWithFallback('guest.card.time', 'Your guest visit ends in %time%.')) }
                            </p> }
                    </div>
                </div> }
        </>
    );
};
