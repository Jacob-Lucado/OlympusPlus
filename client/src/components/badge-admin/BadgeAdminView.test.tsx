import { AddLinkEventTracker } from '@volt/renderer';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BadgeAdminView } from './BadgeAdminView';

const shared = vi.hoisted(() => ({
    permissions: new Set<string>(),
    fetchPage: vi.fn(),
    setRarity: vi.fn(),
    upload: vi.fn(),
    readImage: vi.fn(),
    copy: vi.fn()
}));

vi.mock('../../api', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../api')>();

    return {
        ...actual,
        fetchBadgeAdminPage: shared.fetchPage,
        setBadgeRarity: shared.setRarity,
        uploadBadge: shared.upload,
        readBadgeImage: shared.readImage,
        CopyToClipboard: shared.copy,
        localizeWithFallback: (_key: string, fallback: string, parameters: string[] = null, replacements: string[] = null) =>
            (parameters ?? []).reduce((text, name, index) => text.replace(`%${name}%`, replacements[index]), fallback)
    };
});

vi.mock('../../hooks', () => ({ useHasPermission: (key: string) => shared.permissions.has(key) }));

vi.mock('../../common', () => {
    const colors = { glow: '', pillBackground: '', pillBorder: '', pillText: '' };

    return {
        BADGE_RARITY_COLORS: { common: colors, rare: colors, epic: colors, legendary: colors, mythical: colors, unique: colors },
        NitroCardView: ({ children, uniqueKey }: { children: ReactNode; uniqueKey: string }) => <div data-testid={`window-${uniqueKey}`}>{children}</div>,
        NitroCardContentView: ({ children }: { children: ReactNode }) => <div>{children}</div>,
        NitroCardHeaderView: ({ headerText, onCloseClick }: { headerText: string; onCloseClick: () => void }) => (
            <div>
                {headerText}
                <button type="button" onClick={onCloseClick}>
                    close
                </button>
            </div>
        ),
        LayoutBadgeImageView: ({ badgeCode }: { badgeCode: string }) => <i data-badge={badgeCode} />
    };
});

const pageOf = (extra: object = {}) => ({
    query: '',
    filter: '',
    page: 0,
    pages: 3,
    total: 150,
    uploadEnabled: true,
    entries: [
        { badgeCode: 'ADM', ownerCount: 2, autoRarity: 'mythical', manualRarity: '' },
        { badgeCode: 'ACH_Login1', ownerCount: 0, autoRarity: '', manualRarity: 'rare' }
    ],
    ...extra
});

const lastRequest = () => shared.fetchPage.mock.calls[shared.fetchPage.mock.calls.length - 1];

const open = async () => {
    const calls = vi.mocked(AddLinkEventTracker).mock.calls;

    await act(async () => calls[calls.length - 1][0].linkReceived('badge-admin/toggle'));
};

const openManager = async () => {
    shared.permissions.add('acc_badges_manage');
    render(<BadgeAdminView />);
    await open();
};

describe('BadgeAdminView', () => {
    beforeEach(() => {
        shared.permissions.clear();
        shared.fetchPage.mockReset().mockResolvedValue(pageOf());
        shared.setRarity.mockReset();
        shared.upload.mockReset();
        shared.readImage.mockReset();
        shared.copy.mockReset().mockResolvedValue(true);
    });

    afterEach(cleanup);

    it('stays closed and silent without acc_badges_manage', async () => {
        render(<BadgeAdminView />);
        await open();

        expect(screen.queryByTestId('window-badge-admin')).toBeNull();
        expect(shared.fetchPage).not.toHaveBeenCalled();
    });

    it('opens on its link and lists the first page with every code in clear', async () => {
        await openManager();

        expect(screen.getByText('Badge manager')).toBeInTheDocument();
        expect(shared.fetchPage).toHaveBeenCalledWith('', '', 0);
        expect(screen.getByText('ADM')).toBeInTheDocument();
        expect(screen.getByText('ACH_Login1')).toBeInTheDocument();
        expect(screen.getByText('Page 1 of 3 · 150 badges')).toBeInTheDocument();
        expect(screen.getByText('Mythic')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'close' }));
        expect(screen.queryByTestId('window-badge-admin')).toBeNull();
    });

    it('shows the code of the selected badge and copies it', async () => {
        await openManager();

        expect(screen.queryByTestId('badge-admin-code')).toBeNull();

        fireEvent.click(screen.getByTitle('ACH_Login1'));
        expect(screen.getByTestId('badge-admin-code').textContent).toBe('ACH_Login1');
        expect(screen.getByText('Owners: 0')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Rare' }).getAttribute('aria-pressed')).toBe('true');

        fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
        expect(shared.copy).toHaveBeenCalledWith('ACH_Login1');
        expect(await screen.findByRole('button', { name: 'Code copied' })).toBeInTheDocument();
    });

    it('gives a manual rarity, then hands the badge back to its owner count', async () => {
        shared.setRarity.mockResolvedValueOnce('epic').mockResolvedValueOnce('');
        await openManager();

        fireEvent.click(screen.getByTitle('ADM'));
        expect(screen.getByText('Automatic rarity: Mythic')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Automatic' }).getAttribute('aria-pressed')).toBe('true');

        fireEvent.click(screen.getByRole('button', { name: 'Epic' }));
        expect(shared.setRarity).toHaveBeenLastCalledWith('ADM', 'epic');
        expect((await screen.findByRole('status')).textContent).toBe('Rarity of ADM updated.');
        expect(screen.getByRole('button', { name: 'Epic' }).getAttribute('aria-pressed')).toBe('true');

        fireEvent.click(screen.getByRole('button', { name: 'Automatic' }));
        expect(shared.setRarity).toHaveBeenLastCalledWith('ADM', '');
        await waitFor(() => expect(screen.getByRole('button', { name: 'Automatic' }).getAttribute('aria-pressed')).toBe('true'));
    });

    it('reports the refusal of the plugin in clear and leaves the rarity as it was', async () => {
        shared.setRarity.mockRejectedValueOnce(Object.assign(new Error('Unknown badge code.'), { code: 'unknown_badge' }));
        await openManager();

        fireEvent.click(screen.getByTitle('ADM'));
        fireEvent.click(screen.getByRole('button', { name: 'Unique' }));

        expect((await screen.findByRole('status')).textContent).toBe('This badge no longer exists.');
        expect(screen.getByRole('button', { name: 'Unique' }).getAttribute('aria-pressed')).toBe('false');
    });

    it('searches, filters and pages on the server', async () => {
        await openManager();

        fireEvent.change(screen.getByLabelText('Search by code'), { target: { value: ' adm ' } });
        await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Search' })));
        expect(lastRequest()).toEqual(['adm', '', 0]);

        await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Manual rarity' })));
        expect(lastRequest()).toEqual(['adm', 'manual', 0]);

        expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
        shared.fetchPage.mockResolvedValue(pageOf({ page: 2 }));
        await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Next' })));
        expect(lastRequest()).toEqual(['adm', 'manual', 1]);
        expect(screen.getByText('Page 3 of 3 · 150 badges')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Back' })).not.toBeDisabled();
    });

    it('offers a retry when the list does not come', async () => {
        shared.fetchPage.mockReset().mockRejectedValueOnce(new Error('timeout')).mockResolvedValue(pageOf());
        await openManager();

        expect(screen.getByText('The badge list is not available.')).toBeInTheDocument();

        await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })));
        expect(screen.getByText('ADM')).toBeInTheDocument();
        expect(screen.queryByText('The badge list is not available.')).toBeNull();
    });

    it('uploads only with a valid code, then searches the new badge', async () => {
        const png = new Uint8Array([0x89, 0x50]);

        shared.readImage.mockResolvedValue({ png, preview: 'data:image/png;base64,iVBORw==' });
        shared.upload.mockResolvedValue('EVT_2026');
        await openManager();

        fireEvent.click(screen.getByRole('button', { name: 'Upload new' }));
        expect(screen.getByRole('button', { name: 'Upload' })).toBeDisabled();

        await act(async () => fireEvent.change(screen.getByTestId('badge-admin-file'), { target: { files: [new File(['x'], 'my badge.png', { type: 'image/png' })] } }));

        const code = screen.getByLabelText('Badge code') as HTMLInputElement;

        expect(code.value).toBe('my_badge');
        expect(screen.getByRole('button', { name: 'Upload' })).not.toBeDisabled();

        fireEvent.change(code, { target: { value: 'evt 2026' } });
        expect(screen.getByRole('button', { name: 'Upload' })).toBeDisabled();
        expect(screen.getByText('The code can only use letters, digits and underscores, up to 32 characters.')).toBeInTheDocument();

        fireEvent.change(code, { target: { value: 'EVT_2026' } });
        await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Upload' })));

        expect(shared.upload).toHaveBeenCalledWith('EVT_2026', png);
        expect(lastRequest()).toEqual(['EVT_2026', '', 0]);
        expect(screen.getByRole('status').textContent).toBe('Badge EVT_2026 uploaded.');
        expect((screen.getByLabelText('Search by code') as HTMLInputElement).value).toBe('EVT_2026');
    });

    it('refuses an image the plugin would refuse and a code already taken', async () => {
        shared.readImage.mockRejectedValueOnce(Object.assign(new Error('wrong_dimensions'), { code: 'wrong_dimensions' }));
        shared.readImage.mockResolvedValue({ png: new Uint8Array([1]), preview: 'data:image/png;base64,iVBORw==' });
        shared.upload.mockRejectedValue(Object.assign(new Error('A badge with this code already exists.'), { code: 'code_taken' }));
        await openManager();

        fireEvent.click(screen.getByRole('button', { name: 'Upload new' }));

        const file = screen.getByTestId('badge-admin-file');

        await act(async () => fireEvent.change(file, { target: { files: [new File(['x'], 'big.png', { type: 'image/png' })] } }));
        expect(screen.getByRole('status').textContent).toBe('The badge can be at most 40×40 pixels.');
        expect(screen.getByRole('button', { name: 'Upload' })).toBeDisabled();

        await act(async () => fireEvent.change(file, { target: { files: [new File(['x'], 'ADM.gif', { type: 'image/gif' })] } }));
        await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Upload' })));

        expect(screen.getByRole('status').textContent).toBe('A badge with this code already exists.');
        expect((screen.getByLabelText('Badge code') as HTMLInputElement).value).toBe('ADM');
    });

    it('says so when the server has no badge folder', async () => {
        shared.fetchPage.mockResolvedValue(pageOf({ uploadEnabled: false }));
        await openManager();

        fireEvent.click(screen.getByRole('button', { name: 'Upload new' }));

        expect(screen.getByText('Uploads are unavailable: the badge folder is missing or not writable on the server. Set it in Settings → Reconfigure hotel.')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Upload' })).toBeNull();
    });
});
