import { FC, useEffect, useRef, useState } from 'react';
import { FaCamera, FaTimes } from 'react-icons/fa';
import { blitRoomCanvasToViewfinder, CameraViewport, getTrustedCameraViewport, getViewfinderRoomFrame, LocalizeText, PlaySound, SoundNames } from '../../api';
import { DraggableWindow } from '../draggable-window';

interface LayoutMiniCameraViewProps {
    roomId: number;
    viewportReceiver: (viewport: CameraViewport) => Promise<void>;
    onClose: () => void;
    isSaving?: boolean;
    onCaptureError?: () => void;
}

/* The game server draws a 110px room thumbnail; the viewfinder frames those
   110px and the stylesheet shows them at 2x, the size the room info shows the picture. */
export const ROOM_THUMBNAIL_SIZE = 110;

export const LayoutMiniCameraView: FC<LayoutMiniCameraViewProps> = (props) => {
    const { viewportReceiver = null, onClose = null, isSaving = false, onCaptureError = null } = props;
    const elementRef = useRef<HTMLCanvasElement>(null);
    const [isCapturing, setIsCapturing] = useState(false);

    useEffect(() => {
        let frame = 0;
        let last = 0;
        const tick = (now: number) => {
            if (now - last >= 1000 / 24) {
                last = now;
                blitRoomCanvasToViewfinder(elementRef.current, ROOM_THUMBNAIL_SIZE, ROOM_THUMBNAIL_SIZE);
            }
            frame = window.requestAnimationFrame(tick);
        };

        frame = window.requestAnimationFrame(tick);

        return () => window.cancelAnimationFrame(frame);
    }, []);

    const takePicture = async () => {
        if (isCapturing || isSaving) return;

        const frame = getViewfinderRoomFrame(elementRef.current, ROOM_THUMBNAIL_SIZE, ROOM_THUMBNAIL_SIZE);

        if (!frame) {
            onCaptureError?.();
            return;
        }

        setIsCapturing(true);
        PlaySound(SoundNames.CAMERA_SHUTTER);

        try {
            await viewportReceiver(getTrustedCameraViewport(frame));
        } catch {
            onCaptureError?.();
        } finally {
            setIsCapturing(false);
        }
    };

    const isBusy = isCapturing || isSaving;

    return (
        <DraggableWindow handleSelector=".nitro-room-thumbnail-camera__handle">
            <div className="nitro-room-thumbnail-camera" role="dialog" aria-label={LocalizeText('navigator.thumbnail.camera.title')} aria-busy={isBusy}>
                <div className="nitro-room-thumbnail-camera__handle">
                    <FaCamera />
                    <span>{LocalizeText('navigator.thumbnail.camera.title')}</span>
                </div>
                <div className="nitro-room-thumbnail-camera__frame">
                    <canvas
                        ref={elementRef}
                        className="nitro-camera-viewfinder nitro-room-thumbnail-camera__viewfinder pointer-events-none"
                        width={ROOM_THUMBNAIL_SIZE}
                        height={ROOM_THUMBNAIL_SIZE}
                    />
                    <span className="nitro-room-thumbnail-camera__guide" aria-hidden="true" />
                </div>
                <div className="nitro-room-thumbnail-camera__actions">
                    <button type="button" className="nitro-room-thumbnail-camera__button" disabled={isBusy} onClick={onClose}>
                        <FaTimes />
                        <span>{LocalizeText('cancel')}</span>
                    </button>
                    <button type="button" className="nitro-room-thumbnail-camera__button nitro-room-thumbnail-camera__button--save" disabled={isBusy} onClick={takePicture}>
                        <FaCamera />
                        <span>{LocalizeText('navigator.thumbeditor.save')}</span>
                    </button>
                </div>
            </div>
        </DraggableWindow>
    );
};
