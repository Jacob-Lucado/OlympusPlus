import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NotificationBubbleItem, NotificationBubbleType } from '../../../../api';
import { NotificationDefaultBubbleView } from './NotificationDefaultBubbleView';

describe('NotificationDefaultBubbleView', () => {
    it('shows the style icon when the notification brings none of its own', () => {
        const { container } = render(<NotificationDefaultBubbleView item={new NotificationBubbleItem('Discussions may be monitored', NotificationBubbleType.INFO)} onClose={() => undefined} />);

        expect(container.querySelector('img')?.getAttribute('src')).toContain('if_icon_temp');
    });

    it('keeps the icon a notification sends', () => {
        const { container } = render(<NotificationDefaultBubbleView item={new NotificationBubbleItem('Hi', NotificationBubbleType.INFO, '/badge.png')} onClose={() => undefined} />);

        expect(container.querySelector('img')?.getAttribute('src')).toBe('/badge.png');
    });
});
