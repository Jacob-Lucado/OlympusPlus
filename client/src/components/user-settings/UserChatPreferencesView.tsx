import { RoomChatSettings } from '@volt/renderer';
import { FC } from 'react';
import { localizeWithFallback } from '../../api';
import { useChatPreferences } from '../../hooks';

interface SelectRowProps {
    label: string;
    value: number;
    options: [number, string][];
    onChange: (value: number) => void;
}

const SelectRow: FC<SelectRowProps> = ({ label, value, options, onChange }) => (
    <label className="nitro-user-settings__field">
        <span className="nitro-user-settings__label">{label}</span>
        <select aria-label={label} value={value} onChange={(event) => onChange(Number(event.target.value))}>
            {options.map(([optionValue, optionLabel]) => (
                <option key={optionValue} value={optionValue}>
                    {optionLabel}
                </option>
            ))}
        </select>
    </label>
);

// Same drop-menus and option order as the official toolbar_chat_settings layout (ChatSettingsView).
export const UserChatPreferencesView: FC<{}> = () => {
    const [preferences, setPreferences] = useChatPreferences();

    return (
        <div className="nitro-user-settings__section">
            <span className="nitro-user-settings__section-title">{localizeWithFallback('toolbar.chat.settings.title', 'Chat bubbles')}</span>
            <SelectRow
                label={localizeWithFallback('toolbar.chat.settings.mode', 'Chat mode')}
                options={[
                    [RoomChatSettings.CHAT_MODE_FREE_FLOW, localizeWithFallback('navigator.roomsettings.chat.mode.free.flow', 'Free flow')],
                    [RoomChatSettings.CHAT_MODE_LINE_BY_LINE, localizeWithFallback('navigator.roomsettings.chat.mode.line.by.line', 'Line by line')]
                ]}
                value={preferences.mode}
                onChange={(mode) => setPreferences({ mode })}
            />
            <SelectRow
                label={localizeWithFallback('toolbar.chat.settings.bubble_width', 'Bubble width')}
                options={[
                    [RoomChatSettings.CHAT_BUBBLE_WIDTH_WIDE, localizeWithFallback('navigator.roomsettings.chat.bubbles.width.wide', 'Wide')],
                    [RoomChatSettings.CHAT_BUBBLE_WIDTH_NORMAL, localizeWithFallback('navigator.roomsettings.chat.bubbles.width.normal', 'Normal')],
                    [RoomChatSettings.CHAT_BUBBLE_WIDTH_THIN, localizeWithFallback('navigator.roomsettings.chat.bubbles.width.thin', 'Narrow')]
                ]}
                value={preferences.bubbleWidth}
                onChange={(bubbleWidth) => setPreferences({ bubbleWidth })}
            />
            <SelectRow
                label={localizeWithFallback('toolbar.chat.settings.scroll_speed', 'Scroll speed')}
                options={[
                    [RoomChatSettings.CHAT_SCROLL_SPEED_FAST, localizeWithFallback('navigator.roomsettings.chat.speed.fast', 'Fast')],
                    [RoomChatSettings.CHAT_SCROLL_SPEED_NORMAL, localizeWithFallback('navigator.roomsettings.chat.speed.normal', 'Normal')],
                    [RoomChatSettings.CHAT_SCROLL_SPEED_SLOW, localizeWithFallback('navigator.roomsettings.chat.speed.slow', 'Slow')]
                ]}
                value={preferences.scrollSpeed}
                onChange={(scrollSpeed) => setPreferences({ scrollSpeed })}
            />
        </div>
    );
};
