/* @vitest-environment jsdom */

import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTrustedCameraImage, renderTrustedCamera, SendMessageComposer } from '../../../../api';
import { useCameraCheckout } from './useCameraCheckout';

vi.mock('@volt/renderer', async (importOriginal) => {
    const original = await importOriginal<Record<string, unknown>>();
    const composer = (name: string) =>
        class {
            public readonly name = name;
            public readonly args: unknown[];
            constructor(...args: unknown[]) {
                this.args = args;
            }
        };

    return {
        ...original,
        CameraPublishStatusMessageEvent: class {},
        CameraPurchaseOKMessageEvent: class {},
        CompetitionStatusMessageEvent: class {},
        NitroToolbarAnimateIconEvent: class {},
        ToolbarIconEnum: { INVENTORY: 'inventory' },
        PurchasePhotoMessageComposer: composer('purchase'),
        PublishPhotoMessageComposer: composer('publish'),
        PhotoCompetitionMessageComposer: composer('competition')
    };
});

vi.mock('../../../../api', () => ({
    GetConfigurationValue: (_key: string, fallback: unknown) => fallback,
    LocalizeText: (key: string) => key,
    OpenUrl: vi.fn(),
    SendMessageComposer: vi.fn(),
    renderTrustedCamera: vi.fn(),
    loadTrustedCameraImage: vi.fn()
}));

vi.mock('../../../../hooks', () => ({
    useMessageEvent: vi.fn(),
    useNotification: () => ({ simpleAlert: vi.fn(), showConfirm: vi.fn() }),
    usePurse: () => ({ getCurrencyAmount: () => 100 })
}));

const price = { credits: 1, duckets: 0, publishDucketPrice: 0 };
const box = { current: null };

describe('camera checkout', () => {
    beforeEach(() => {
        vi.mocked(SendMessageComposer).mockClear();
        vi.mocked(renderTrustedCamera).mockClear();
        vi.mocked(renderTrustedCamera).mockResolvedValue({ v: 1, requestId: 'r', draftId: 'd', url: '/camera/abc123.png', stage: 'render' });
        vi.mocked(loadTrustedCameraImage).mockResolvedValue({ src: 'data:image/png;base64,AAA' } as HTMLImageElement);
    });

    it('has the server render the shot with its edits and buys that rendered photo', async () => {
        const render = { draftId: 'draft-1', effects: [{ name: 'sepia', strength: 0.5 }], zoom: true };
        const { result } = renderHook(() => useCameraCheckout(render, price, box));

        expect(renderTrustedCamera).toHaveBeenCalledWith('draft-1', [{ name: 'sepia', strength: 0.5 }], true);
        await waitFor(() => expect(result.current.pictureUrl).toBe('data:image/png;base64,AAA'));

        act(() => result.current.onImageLoaded());
        act(() => result.current.processAction('buy'));

        const sent = vi.mocked(SendMessageComposer).mock.calls.at(-1)[0] as unknown as { name: string; args: unknown[] };
        expect(sent.name).toBe('purchase');
        expect(sent.args).toEqual(['abc123']);
    });

    it('fails the checkout when the shot never reached the server', () => {
        const { result } = renderHook(() => useCameraCheckout({ draftId: null, effects: [], zoom: false }, price, box));

        expect(renderTrustedCamera).not.toHaveBeenCalled();
        expect(result.current.hasRenderingFailed).toBe(true);
    });
});
