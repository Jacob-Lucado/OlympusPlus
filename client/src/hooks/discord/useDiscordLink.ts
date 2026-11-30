import { DiscordLinkRequestComposer, DiscordLinkStatusEvent, DiscordStatusRequestComposer, DiscordUnlinkComposer } from '@volt/renderer';
import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSharedHook, useSharedHook } from '@/state/useSharedHook';
import {
    GetConfigurationValue,
    ParseDiscordCallbackMessage,
    SendMessageComposer
} from '../../api';
import { useMessageEvent } from '../events';

export interface DiscordLinkStatus {
    configured: boolean;
    linked: boolean;
    discordId: string;
    username: string;
    avatar: string;
    linkedAt: number;
}

const EMPTY_STATUS: DiscordLinkStatus = { configured: false, linked: false, discordId: '', username: '', avatar: '', linkedAt: 0 };

const POPUP_FEATURES = 'popup=yes,width=500,height=760,resizable=yes,scrollbars=yes';

/* The emulator needs client id, secret and redirect uri; the client only needs the public pair to open the popup. */
const useDiscordLinkState = () => {
    const [status, setStatus] = useState<DiscordLinkStatus>(EMPTY_STATUS);
    const [isLoaded, setIsLoaded] = useState(false);
    const [isBusy, setIsBusy] = useState(false);
    const [error, setError] = useState('');

    const stateRef = useRef('');
    const popupRef = useRef<Window | null>(null);

    const canLink = status.configured;

    useMessageEvent<DiscordLinkStatusEvent>(DiscordLinkStatusEvent, (event) => {
        const parser = event.getParser();

        setStatus({
            configured: parser.configured,
            linked: parser.linked,
            discordId: parser.discordId,
            username: parser.username,
            avatar: parser.avatar,
            linkedAt: parser.linkedAt
        });
        setError(parser.error);
        setIsLoaded(true);
        setIsBusy(false);
    });

    const closePopup = useCallback(() => {
        if (popupRef.current && !popupRef.current.closed) popupRef.current.close();

        popupRef.current = null;
        stateRef.current = '';
    }, []);

    useEffect(() => {
        const onMessage = (event: MessageEvent) => {
            const result = ParseDiscordCallbackMessage(event.data, event.origin, window.location.origin, stateRef.current);

            if (!result) return;

            closePopup();

            if (!result.code) {
                setError(result.error);
                setIsBusy(false);
                return;
            }

            SendMessageComposer(new DiscordLinkRequestComposer(result.code));
        };

        window.addEventListener('message', onMessage);

        return () => {
            window.removeEventListener('message', onMessage);
            closePopup();
        };
    }, [closePopup]);

    const refresh = useCallback(() => SendMessageComposer(new DiscordStatusRequestComposer()), []);

    // The website links the account. Once its window closes the hotel reads the link again.
    const link = useCallback(() => {
        if (!canLink || isBusy) return;

        const popup = window.open(GetConfigurationValue<string>('discord.link.url', '/auth/discord'), 'olympus-discord-link', POPUP_FEATURES);

        if (!popup) {
            setError('popup_blocked');
            return;
        }

        popupRef.current = popup;
        setError('');
        setIsBusy(true);

        const timer = window.setInterval(() => {
            if (!popup.closed) return;

            window.clearInterval(timer);
            popupRef.current = null;
            SendMessageComposer(new DiscordStatusRequestComposer());
        }, 500);
    }, [canLink, isBusy]);

    const unlink = useCallback(() => {
        if (!status.linked || isBusy) return;

        setError('');
        setIsBusy(true);
        SendMessageComposer(new DiscordUnlinkComposer());
    }, [isBusy, status.linked]);

    return { status, isLoaded, isBusy, error, canLink, refresh, link, unlink };
};

export const useDiscordLink = () => useSharedHook(useDiscordLinkState);

registerSharedHook(useDiscordLinkState);
