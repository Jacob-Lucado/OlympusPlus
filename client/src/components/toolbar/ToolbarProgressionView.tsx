import { CreateLinkEvent, RewardTrackData } from '@volt/renderer';
import { FC, RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GetConfigurationValue, localizeWithFallback } from '../../api';
import { LayoutItemCountView } from '../../common';

interface ToolbarProgressionViewProps {
    achievementCount: number;
    dailyTaskCount: number;
    rewardTracks: RewardTrackData[];
    anchorRef: RefObject<HTMLElement>;
    onClose: () => void;
}

interface ProgressionEntry {
    key: string;
    label: string;
    link: string;
    count?: number;
}

const trackTitle = (id: string) => id.replace(/[_-]+/g, ' ').replace(/([a-z])(\d)/gi, '$1 $2').replace(/^./, (c) => c.toUpperCase());

/** The menu above the progression button: everything a player works towards, in one place. */
export const ToolbarProgressionView: FC<ToolbarProgressionViewProps> = ({ achievementCount, dailyTaskCount, rewardTracks, anchorRef, onClose }) => {
    const elementRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<{ left: number; bottom: number }>(null);

    // The toolbar clips and stacks its icons, so the menu sits on the page above the button instead.
    useLayoutEffect(() => {
        const place = () => {
            const rect = anchorRef.current?.getBoundingClientRect();

            if (rect) setPosition({ left: rect.left + rect.width / 2, bottom: window.innerHeight - rect.top + 8 });
        };

        place();
        window.addEventListener('resize', place);

        return () => window.removeEventListener('resize', place);
    }, [anchorRef]);

    useEffect(() => {
        const onClick = (event: MouseEvent) => {
            if (elementRef.current?.contains(event.target as Node) || anchorRef.current?.contains(event.target as Node)) return;

            onClose();
        };
        const timeout = window.setTimeout(() => document.addEventListener('click', onClick), 0);

        return () => {
            window.clearTimeout(timeout);
            document.removeEventListener('click', onClick);
        };
    }, [anchorRef, onClose]);

    const entries: ProgressionEntry[] = [];

    if (GetConfigurationValue('dailytasks.enabled')) entries.push({ key: 'dailytasks', label: localizeWithFallback('widget.progmenu.dailytasks', 'Daily tasks'), link: 'dailytasks/open', count: dailyTaskCount });
    if (!GetConfigurationValue('toolbar.hide.quests')) entries.push({ key: 'quests', label: localizeWithFallback('widget.progmenu.quests', 'Quests'), link: 'quests/toggle' });
    entries.push({ key: 'achievements', label: localizeWithFallback('widget.progmenu.achievements', 'Achievements'), link: 'achievements/toggle', count: achievementCount });
    entries.push({ key: 'leaderboards', label: localizeWithFallback('widget.progmenu.leaderboards', 'Leaderboards'), link: 'badge-leaderboard/show' });

    for (const track of rewardTracks) {
        const fallback = track.id === 'introduction' ? 'Introduction' : trackTitle(track.id);
        const key = track.id === 'introduction' ? 'widget.progmenu.introduction' : `widget.progmenu.rewardtrack.${track.id}`;

        entries.push({ key: `track-${track.id}`, label: localizeWithFallback(key, fallback), link: `reward_track/open/${track.id}`, count: track.claimablePrizeCount });
    }

    entries.push({ key: 'dailyhub', label: localizeWithFallback('memenu.dailyhub', 'Daily Hub'), link: 'daily-hub/toggle' });

    if (GetConfigurationValue('classic.collectibles.hub.enabled') && GetConfigurationValue('collectibles.hub.enabled')) {
        entries.push({ key: 'collectibles', label: localizeWithFallback('memenu.collectibles', 'Collectibles'), link: 'collectibles/open' });
    }

    if (!position) return null;

    return createPortal(
        <div ref={elementRef} className="tb-progression-menu" role="menu" style={{ left: position.left, bottom: position.bottom }}>
            {entries.map((entry) => (
                <button
                    key={entry.key}
                    type="button"
                    role="menuitem"
                    className="tb-progression-menu__item"
                    onClick={() => {
                        onClose();
                        CreateLinkEvent(entry.link);
                    }}
                >
                    <span>{entry.label}</span>
                    {entry.count > 0 && <LayoutItemCountView skin="flat" count={entry.count} className="tb-progression-menu__count" />}
                </button>
            ))}
        </div>,
        document.body
    );
};
