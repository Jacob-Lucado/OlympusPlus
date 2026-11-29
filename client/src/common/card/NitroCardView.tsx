import { FC, useMemo, useRef } from 'react';
import { Column, ColumnProps } from '..';
import { DraggableWindow, DraggableWindowPosition, DraggableWindowProps } from '../draggable-window';
import { NitroCardContextProvider } from './NitroCardContext';
import { useWindowFitZoom } from './useWindowFitZoom';

export interface NitroCardViewProps extends DraggableWindowProps, ColumnProps {
    theme?: string;
    isResizable?: boolean;
    frameStyle?: number | null;
    classicScrollbar?: boolean;
    resizeAxis?: 'both' | 'vertical' | 'horizontal';
    nativeShadow?: boolean;
}

export const NitroCardView: FC<NitroCardViewProps> = (props) => {
    const {
        theme = 'primary',
        uniqueKey = null,
        handleSelector = '.drag-handler',
        windowPosition = DraggableWindowPosition.CENTER,
        disableDrag = false,
        overflow = 'hidden',
        position = 'relative',
        gap = 0,
        classNames = [],
        isResizable = true,
        frameStyle = null,
        dragStyle,
        offsetLeft,
        offsetTop,
        style,
        initialPosition,
        constrainToViewport,
        unconstrainedPosition,
        onPositionChange,
        touchPresentation,
        classicScrollbar,
        resizeAxis = 'both',
        nativeShadow,
        ...rest
    } = props;
    const elementRef = useRef<HTMLDivElement>(null);
    // Every window is drawn for a monitor and scaled to the viewport it actually gets;
    // on touch the card fills the screen and its content is zoomed to fit it.
    const zoom = useWindowFitZoom(elementRef);
    const zoomedStyle = useMemo(() => ((zoom === 1) ? style : { ...style, zoom }), [style, zoom]);

    const getClassNames = useMemo(() => {
        const newClassNames: string[] = [isResizable ? 'resize' : 'resize-none', 'nitro-card', 'nitro-card-shell', `theme-${theme}`];

        if (frameStyle !== null) newClassNames.push(`nitro-card-frame-${frameStyle}`);
        if (zoom !== 1) newClassNames.push('nitro-card-zoomed');
        if (isResizable && resizeAxis !== 'both') newClassNames.push(`resize-${resizeAxis}`);
        if (classNames.length) newClassNames.push(...classNames);

        return newClassNames;
    }, [classNames, frameStyle, isResizable, resizeAxis, zoom]);

    return (
        <NitroCardContextProvider value={{ theme }}>
            <DraggableWindow
                disableDrag={disableDrag}
                dragStyle={dragStyle}
                handleSelector={handleSelector}
                initialPosition={initialPosition}
                constrainToViewport={constrainToViewport}
                unconstrainedPosition={unconstrainedPosition}
                onPositionChange={onPositionChange}
                touchPresentation={touchPresentation}
                offsetLeft={offsetLeft}
                offsetTop={offsetTop}
                uniqueKey={uniqueKey}
                windowPosition={windowPosition}
            >
                <Column classNames={getClassNames} gap={gap} innerRef={elementRef} overflow={overflow} position={position} style={zoomedStyle} {...rest} />
            </DraggableWindow>
        </NitroCardContextProvider>
    );
};
