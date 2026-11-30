/* @vitest-environment jsdom */

import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DispatchUiEvent, NotificationAlertItem } from '../../../../api';
import { NotificationCommandListAlertView } from './NotificationCommandListAlertView';

vi.mock('../../../../api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../../../api')>()),
    DispatchUiEvent: vi.fn(),
    LocalizeText: (key: string) => key
}));
vi.mock('../../../../common', () => ({
    LayoutNotificationAlertView: ({ title, children }: { title: string; children: React.ReactNode }) => <div><h3>{title}</h3>{children}</div>
}));

const item = { messages: ['Your Commands (6):\r:sit\r:ban <username>\r:alert <username> <message>\r:bankbalance\r:roommute\r:danceall\r'] } as NotificationAlertItem;

describe('NotificationCommandListAlertView', () => {
    afterEach(() => cleanup());

    it('lists only the populated categories in the sidebar, filters by category and by search, and inserts a command into the chat', () => {
        const { container, getByText, getByPlaceholderText } = render(<NotificationCommandListAlertView item={item} onClose={vi.fn()} />);

        expect(container.querySelector('h3')).toHaveTextContent('Commands (6)');
        expect([...container.querySelectorAll('.command-list__nav-item')].map((entry) => entry.textContent)).toEqual([
            'All commands6', 'My avatar1', 'Social and fun1', 'Bank and games1', 'Moderation3'
        ]);
        expect(container.querySelector('.command-list__nav-item.is-active')).toHaveTextContent('All commands');
        expect(container.querySelectorAll('.command-list__row')).toHaveLength(6);

        fireEvent.click(getByText('Moderation'));

        expect(container.querySelector('.command-list__nav-item.is-active')).toHaveTextContent('Moderation');
        expect([...container.querySelectorAll('.command-list__name')].map((entry) => entry.textContent)).toEqual([':ban<username>', ':alert<username> <message>', ':roommute']);
        expect(container.querySelector('h3')).toHaveTextContent('Commands (3/6)');

        fireEvent.click(getByText('All commands'));
        fireEvent.change(getByPlaceholderText('Search for a command...'), { target: { value: 'message' } });

        expect(container.querySelectorAll('.command-list__row')).toHaveLength(1);

        fireEvent.click(container.querySelector('.command-list__row'));

        expect(vi.mocked(DispatchUiEvent)).toHaveBeenCalledWith(expect.objectContaining({ _chatMode: 'text', _userName: ':alert <username> <message> ' }));
    });
});
