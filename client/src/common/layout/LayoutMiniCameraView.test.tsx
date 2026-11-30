import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LayoutMiniCameraView } from './LayoutMiniCameraView';

const mocks = vi.hoisted(() => ({
    viewport: { width: 800, height: 600, offsetX: 0, offsetY: 0, x: 3, y: 30, cropWidth: 110, cropHeight: 110, scale: 1, locationX: 0, locationY: 0, locationZ: 0 },
    getViewfinderRoomFrame: vi.fn(() => ({ x: 3, y: 30, width: 110, height: 110 }))
}));

vi.mock('../../api', () => ({
    LocalizeText: (key: string) => key,
    PlaySound: vi.fn(),
    SoundNames: { CAMERA_SHUTTER: 'camera-shutter' },
    blitRoomCanvasToViewfinder: vi.fn(),
    getViewfinderRoomFrame: mocks.getViewfinderRoomFrame,
    getTrustedCameraViewport: vi.fn(() => mocks.viewport)
}));

afterEach(cleanup);

describe('room thumbnail viewfinder', () => {
    it('sends one 110px viewpoint while the server request is pending', () => {
        const viewportReceiver = vi.fn(() => new Promise<void>(() => undefined));
        render(<LayoutMiniCameraView roomId={42} viewportReceiver={viewportReceiver} onClose={vi.fn()} />);

        const saveButton = screen.getByRole('button', { name: 'navigator.thumbeditor.save' });
        fireEvent.click(saveButton);
        fireEvent.click(saveButton);

        expect(mocks.getViewfinderRoomFrame).toHaveBeenCalledWith(expect.anything(), 110, 110);
        expect(viewportReceiver).toHaveBeenCalledTimes(1);
        expect(viewportReceiver).toHaveBeenCalledWith(mocks.viewport);
        expect(saveButton).toBeDisabled();
    });

    it('reports a frame it cannot take', () => {
        mocks.getViewfinderRoomFrame.mockReturnValueOnce(null);
        const onCaptureError = vi.fn();
        render(<LayoutMiniCameraView roomId={42} viewportReceiver={vi.fn()} onClose={vi.fn()} onCaptureError={onCaptureError} />);

        fireEvent.click(screen.getByRole('button', { name: 'navigator.thumbeditor.save' }));

        expect(onCaptureError).toHaveBeenCalledTimes(1);
    });
});
