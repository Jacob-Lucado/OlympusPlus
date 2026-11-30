import { AvatarAction, IGetImageListener, IImageResult, IObjectData, IRoomEngine, IRoomObjectController, IRoomRenderingCanvas, IVector3D, LegacyDataType, RoomObjectCategory, RoomObjectUserType, RoomObjectVariable } from '@volt/api';
import { FloorHeightMapMessageParser, RoomEntryTileMessageParser } from '@volt/communication';
import { GetEventDispatcher, RoomEngineEvent, RoomEngineObjectEvent } from '@volt/events';
import { GetTickerTime, RoomId, Vector3d } from '@volt/utils';
import { Container, ImageSource, Point, Rectangle, Sprite, Texture } from 'pixi.js';
import { RoomEngine } from './RoomEngine';
import { ObjectRoomMapUpdateMessage } from './messages';
import { RoomPlaneParser } from './object/RoomPlaneParser';
import { LegacyWallGeometry } from './utils/LegacyWallGeometry';
import { IRoomPreviewCapabilities, RoomPreviewMode } from './RoomPreviewCapabilities';

/**
 * A point to pin the preview camera to, as a plain pair so a caller does not have to reach
 * for pixi to build one. A pixi Point satisfies it.
 */
export interface IRoomPreviewAnchor
{
    readonly x: number;
    readonly y: number;
}

export class RoomPreviewer
{
    public static SCALE_NORMAL: number = 64;
    public static SCALE_SMALL: number = 32;
    public static PREVIEW_COUNTER: number = 0;
    public static PREVIEW_CANVAS_ID: number = 1;
    public static PREVIEW_OBJECT_ID: number = 1;
    public static PREVIEW_OBJECT_LOCATION_X: number = 2;
    public static PREVIEW_OBJECT_LOCATION_Y: number = 2;
    private static PREVIEW_WALL_ITEM_LOCATION: Vector3d = new Vector3d(0.5, 2.3, 1.8);

    private static ALLOWED_IMAGE_CUT: number = 0.25;
    private static AUTOMATIC_STATE_CHANGE_INTERVAL: number = 2500;
    private static AVATAR_ACTION_COUNT: number = 6;
    private static AVATAR_ACTION_DANCE: number = 2;
    private static AVATAR_ACTION_LAY: number = 4;
    private static AVATAR_ACTION_SIT: number = 3;
    private static AVATAR_ACTION_STAND: number = 0;
    private static AVATAR_ACTION_WALK: number = 1;
    private static AVATAR_ACTION_WAVE: number = 5;
    private static ZOOM_ENABLED: boolean = true;
    /** Rows between the top of the visible band and an object still reading as standing in it. */
    private static PREVIEW_CROP_TOLERANCE: number = 16;

    private _roomEngine: IRoomEngine;
    private _planeParser: RoomPlaneParser;
    private _previewRoomId: number = 1;
    private _currentPreviewObjectType: number = 0;
    private _currentPreviewObjectCategory: number = 0;
    private _currentPreviewObjectData: string = '';
    private _currentPreviewRectangle: Rectangle = null;
    private _currentPreviewCanvasWidth: number = 0;
    private _currentPreviewCanvasHeight: number = 0;
    private _currentPreviewScale: number = 64;
    private _previewCanvasScale: number = 1;
    private _currentPreviewNeedsZoomOut: boolean;
    private _automaticStateChange: boolean;
    private _currentAvatarAction: number = RoomPreviewer.AVATAR_ACTION_STAND;
    private _currentAvatarDirection: number = 2;
    private _currentAvatarHeadDirection: number = 3;
    private _previousAutomaticStateChangeTime: number;
    private _addViewOffset: Point;
    private _centerWallItems: boolean = false;
    private _previewAnchor: IRoomPreviewAnchor | null = null;
    private _centerPreviewObject: boolean = false;
    private _previewObjectBounds: Rectangle = null;
    private _visibleCanvasHeight: number = 0;
    private _backgroundColor: number | null = 0x000000;
    private _backgroundImageUrl: string = null;
    private _backgroundImageTexture: Texture = null;
    private _backgroundDrawnTexture: Texture = null;
    private _backgroundDrawnPicture: Texture = null;
    private _backgroundImageFocus: Point = new Point(0.5, 0.5);
    private _backgroundImageFollowsZoom: boolean = true;
    private _backgroundSprite: Sprite = null;
    private _disableUpdate: boolean = false;
    private _currentPreviewMode: RoomPreviewMode = 'none';
    private _previewCapabilities: IRoomPreviewCapabilities = {
        mode: 'none',
        canRotate: false,
        canChangeState: false,
        canUseAvatarActions: false,
        canZoomIn: false,
        canZoomOut: false
    };
    private _previewCapabilityListeners = new Set<() => void>();

    constructor(roomEngine: IRoomEngine, roomId: number = 1)
    {
        this._roomEngine = roomEngine;
        this._planeParser = new RoomPlaneParser();
        this._previewRoomId = RoomId.makeRoomPreviewerId(roomId);
        this._addViewOffset = new Point(0, 0);

        this.onRoomObjectAdded = this.onRoomObjectAdded.bind(this);
        this.onRoomInitializedonRoomInitialized = this.onRoomInitializedonRoomInitialized.bind(this);

        if(this.isRoomEngineReady && GetEventDispatcher())
        {
            GetEventDispatcher().addEventListener(RoomEngineObjectEvent.ADDED, this.onRoomObjectAdded);
            GetEventDispatcher().addEventListener(RoomEngineObjectEvent.CONTENT_UPDATED, this.onRoomObjectAdded);
            GetEventDispatcher().addEventListener(RoomEngineEvent.INITIALIZED, this.onRoomInitializedonRoomInitialized);
        }

        this.createRoomForPreview();
    }

    public dispose(): void
    {
        this.reset(true);
        this._previewCapabilityListeners.clear();

        if(this.isRoomEngineReady && GetEventDispatcher())
        {
            GetEventDispatcher().removeEventListener(RoomEngineObjectEvent.ADDED, this.onRoomObjectAdded);
            GetEventDispatcher().removeEventListener(RoomEngineObjectEvent.CONTENT_UPDATED, this.onRoomObjectAdded);
            GetEventDispatcher().removeEventListener(RoomEngineEvent.INITIALIZED, this.onRoomInitializedonRoomInitialized);
        }

        this.releaseBackgroundSprite();

        if(this._planeParser)
        {
            this._planeParser.dispose();

            this._planeParser = null;
        }
    }

    private createRoomForPreview(): void
    {
        if(this.isRoomEngineReady)
        {
            const size = 7;

            const planeParser = new RoomPlaneParser();

            planeParser.initializeTileMap((size + 2), (size + 2));

            let y = 1;

            while(y < (1 + size))
            {
                let x = 1;

                while(x < (1 + size))
                {
                    planeParser.setTileHeight(x, y, 0);

                    x++;
                }

                y++;
            }

            planeParser.initializeFromTileData();

            this._roomEngine.createRoomInstance(this._previewRoomId, planeParser.getMapData());

            planeParser.dispose();
        }
    }

    public reset(skipViewUpdate: boolean): void
    {
        if(this.isRoomEngineReady)
        {
            this._roomEngine.removeRoomObjectFloor(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID);
            this._roomEngine.removeRoomObjectWall(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID);
            this._roomEngine.removeRoomObjectUser(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID);

            if(!skipViewUpdate) this.updatePreviewRoomView();
        }

        this._currentPreviewObjectCategory = RoomObjectCategory.MINIMUM;
        this.resetAvatarPreviewState();
        this.setPreviewMode('none');
    }

    public getPreviewCapabilities(): IRoomPreviewCapabilities
    {
        return this._previewCapabilities;
    }

    public subscribePreviewCapabilities(listener: () => void): () => void
    {
        this._previewCapabilityListeners.add(listener);

        return () => this._previewCapabilityListeners.delete(listener);
    }

    private setPreviewMode(mode: RoomPreviewMode): void
    {
        this._currentPreviewMode = mode;
        this.refreshPreviewCapabilities();
    }

    private refreshPreviewCapabilities(): void
    {
        const isFloorFurniture = (this._currentPreviewMode === 'floor');
        const roomObject = (this._currentPreviewMode === 'none' || !this.isRoomEngineReady)
            ? null
            : this._roomEngine.getRoomObject(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory);
        const directions = roomObject?.model?.getValue<number[]>(RoomObjectVariable.FURNITURE_ALLOWED_DIRECTIONS) ?? [];
        const hasPreviewObject = !!roomObject;
        const nextCapabilities: IRoomPreviewCapabilities = {
            mode: hasPreviewObject ? this._currentPreviewMode : 'none',
            canRotate: hasPreviewObject && ((this._currentPreviewMode === 'avatar') || (this._currentPreviewMode === 'wall') || (isFloorFurniture && directions.length > 1)),
            canChangeState: (isFloorFurniture || (this._currentPreviewMode === 'wall')) && hasPreviewObject,
            canUseAvatarActions: (this._currentPreviewMode === 'avatar') && hasPreviewObject,
            canZoomIn: hasPreviewObject && (this._currentPreviewScale === RoomPreviewer.SCALE_SMALL),
            canZoomOut: hasPreviewObject && (this._currentPreviewScale === RoomPreviewer.SCALE_NORMAL)
        };

        if(
            (nextCapabilities.mode === this._previewCapabilities.mode) &&
            (nextCapabilities.canRotate === this._previewCapabilities.canRotate) &&
            (nextCapabilities.canChangeState === this._previewCapabilities.canChangeState) &&
            (nextCapabilities.canUseAvatarActions === this._previewCapabilities.canUseAvatarActions) &&
            (nextCapabilities.canZoomIn === this._previewCapabilities.canZoomIn) &&
            (nextCapabilities.canZoomOut === this._previewCapabilities.canZoomOut)
        ) return;

        this._previewCapabilities = nextCapabilities;

        for(const listener of this._previewCapabilityListeners) listener();
    }

    public updatePreviewModel(model: string, wallHeight: number, scale: boolean = true): void
    {
        if(!this._planeParser) return;

        const parser = new FloorHeightMapMessageParser();

        parser.flush();
        parser.parseModel(model, wallHeight, scale);

        //@ts-ignore
        const wallGeometry = (this._roomEngine as IRoomCreator).getLegacyWallGeometry(this._previewRoomId);

        if(!wallGeometry) return;

        this._planeParser.reset();

        const width = parser.width;
        const height = parser.height;

        this._planeParser.initializeTileMap(width, height);

        const entryTile: RoomEntryTileMessageParser = null;

        let doorX = -1;
        let doorY = -1;
        let doorZ = 0;
        let doorDirection = 0;

        let y = 0;

        while(y < height)
        {
            let x = 0;

            while(x < width)
            {
                const tileHeight = parser.getHeight(x, y);

                if(((((y > 0) && (y < (height - 1))) || ((x > 0) && (x < (width - 1)))) && (!(tileHeight == RoomPlaneParser.TILE_BLOCKED))) && ((entryTile == null) || ((x == entryTile.x) && (y == entryTile.y))))
                {
                    if(((parser.getHeight(x, (y - 1)) == RoomPlaneParser.TILE_BLOCKED) && (parser.getHeight((x - 1), y) == RoomPlaneParser.TILE_BLOCKED)) && (parser.getHeight(x, (y + 1)) == RoomPlaneParser.TILE_BLOCKED))
                    {
                        doorX = (x + 0.5);
                        doorY = y;
                        doorZ = tileHeight;
                        doorDirection = 90;
                    }

                    if(((parser.getHeight(x, (y - 1)) == RoomPlaneParser.TILE_BLOCKED) && (parser.getHeight((x - 1), y) == RoomPlaneParser.TILE_BLOCKED)) && (parser.getHeight((x + 1), y) == RoomPlaneParser.TILE_BLOCKED))
                    {
                        doorX = x;
                        doorY = (y + 0.5);
                        doorZ = tileHeight;
                        doorDirection = 180;
                    }
                }

                this._planeParser.setTileHeight(x, y, tileHeight);

                x++;
            }

            y++;
        }

        this._planeParser.setTileHeight(Math.floor(doorX), Math.floor(doorY), doorZ);
        this._planeParser.initializeFromTileData(parser.wallHeight);
        this._planeParser.setTileHeight(Math.floor(doorX), Math.floor(doorY), (doorZ + this._planeParser.wallHeight));

        wallGeometry.scale = LegacyWallGeometry.DEFAULT_SCALE;
        wallGeometry.initialize(width, height, this._planeParser.floorHeight);

        let heightIterator = (parser.height - 1);

        while(heightIterator >= 0)
        {
            let widthIterator = (parser.width - 1);

            while(widthIterator >= 0)
            {
                wallGeometry.setHeight(widthIterator, heightIterator, this._planeParser.getTileHeight(widthIterator, heightIterator));
                widthIterator--;
            }

            heightIterator--;
        }

        const roomMap = this._planeParser.getMapData();

        roomMap.doors.push({
            x: doorX,
            y: doorY,
            z: doorZ,
            dir: doorDirection
        });

        const roomObject = this.getRoomPreviewOwnRoomObject();

        if(roomObject) roomObject.processUpdateMessage(new ObjectRoomMapUpdateMessage(roomMap));
    }

    public addFurnitureIntoRoom(classId: number, direction: IVector3D, objectData: IObjectData = null, extra: string = null): number
    {
        if(!objectData) objectData = new LegacyDataType();

        if(this.isRoomEngineReady)
        {
			if((this._currentPreviewObjectCategory === RoomObjectCategory.FLOOR) && (this._currentPreviewObjectType === classId) && (this._currentPreviewObjectData === (extra || ''))) return RoomPreviewer.PREVIEW_OBJECT_ID;
			
            this.reset(false);

            this._currentPreviewObjectType = classId;
            this._currentPreviewObjectCategory = RoomObjectCategory.FLOOR;
            this._currentPreviewObjectData = '';

            if(this._roomEngine.addFurnitureFloor(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, classId, new Vector3d(RoomPreviewer.PREVIEW_OBJECT_LOCATION_X, RoomPreviewer.PREVIEW_OBJECT_LOCATION_Y, 0), direction, 0, objectData, NaN, -1, 0, -1, '', true, false))
            {
                this._previousAutomaticStateChangeTime = GetTickerTime();
                this._automaticStateChange = true;

                const roomObject = this._roomEngine.getRoomObject(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory);

                if(roomObject)
                {
                    if(extra) roomObject.model.setValue(RoomObjectVariable.FURNITURE_EXTRAS, extra);

                    this.applyInvisibleLayerState(roomObject);
                }

                this.setPreviewMode('floor');

                this.updatePreviewRoomView();

                return RoomPreviewer.PREVIEW_OBJECT_ID;
            }
        }

        return -1;
    }

    public addWallItemIntoRoom(classId: number, direction: IVector3D, objectData: string): number
    {
        if(this.isRoomEngineReady)
        {
            if((this._currentPreviewObjectCategory === RoomObjectCategory.WALL) && (this._currentPreviewObjectType === classId) && (this._currentPreviewObjectData === objectData)) return RoomPreviewer.PREVIEW_OBJECT_ID;

            this.reset(false);

            this._currentPreviewObjectType = classId;
            this._currentPreviewObjectCategory = RoomObjectCategory.WALL;
            this._currentPreviewObjectData = objectData;

            if(this._roomEngine.addFurnitureWall(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, classId, RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION, direction, 0, objectData, 0, 0, -1, '', false))
            {
                this._previousAutomaticStateChangeTime = GetTickerTime();
                this._automaticStateChange = true;

                const roomObject = this._roomEngine.getRoomObject(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory);

                if(roomObject) this.applyInvisibleLayerState(roomObject);

                this.setPreviewMode('wall');

                this.updatePreviewRoomView();

                return RoomPreviewer.PREVIEW_OBJECT_ID;
            }
        }

        return -1;
    }

    public addAvatarIntoRoom(figure: string, effect: number): number
    {
        if(this.isRoomEngineReady)
        {
            this.reset(false);

            this._currentPreviewObjectType = 1;
            this._currentPreviewObjectCategory = RoomObjectCategory.UNIT;
            this._currentPreviewObjectData = figure;

            if(this._roomEngine.addRoomObjectUser(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, new Vector3d(RoomPreviewer.PREVIEW_OBJECT_LOCATION_X, RoomPreviewer.PREVIEW_OBJECT_LOCATION_Y, 0), new Vector3d(90, 0, 0), 135, RoomObjectUserType.getTypeNumber(RoomObjectUserType.USER), figure))
            {
                this._previousAutomaticStateChangeTime = GetTickerTime();
                this._automaticStateChange = true;
                this.setPreviewMode('avatar');

                this.updateUserGesture(1);
                this.updateUserEffect(effect);
                this.updateUserPosture('std');
            }

            this.updatePreviewRoomView();

            return RoomPreviewer.PREVIEW_OBJECT_ID;
        }

        return -1;
    }

    public addPetIntoRoom(figure: string): number
    {
        if(this.isRoomEngineReady)
        {
            this.reset(false);

            this._currentPreviewObjectType = 1;
            this._currentPreviewObjectCategory = RoomObjectCategory.UNIT;
            this._currentPreviewObjectData = figure;

            if(this._roomEngine.addRoomObjectUser(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, new Vector3d(RoomPreviewer.PREVIEW_OBJECT_LOCATION_X, RoomPreviewer.PREVIEW_OBJECT_LOCATION_Y, 0), new Vector3d(90, 0, 0), 90, RoomObjectUserType.getTypeNumber(RoomObjectUserType.PET), figure))
            {
                this._previousAutomaticStateChangeTime = GetTickerTime();
                this._automaticStateChange = false;
                this.setPreviewMode('pet');

                this.updateUserGesture(1);
                this.updateUserPosture('std');
            }

            this.updatePreviewRoomView();

            return RoomPreviewer.PREVIEW_OBJECT_ID;
        }

        return -1;
    }

    public updateUserPosture(type: string, parameter: string = ''): void
    {
        if(this.isRoomEngineReady) this._roomEngine.updateRoomObjectUserPosture(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, type, parameter);
    }

    public updateUserGesture(gestureId: number): void
    {
        if(this.isRoomEngineReady) this._roomEngine.updateRoomObjectUserGesture(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, gestureId);
    }

    public updateUserEffect(effectId: number): void
    {
        if(this.isRoomEngineReady) this._roomEngine.updateRoomObjectUserEffect(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, effectId);
    }

    public updateObjectUserFigure(figure: string, gender: string = null, subType: string = null, isRiding: boolean = false): boolean
    {
        if(this.isRoomEngineReady) return this._roomEngine.updateRoomObjectUserFigure(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, figure, gender, subType, isRiding);

        return false;
    }

    public updateObjectUserAction(action: string, value: number, parameter: string = null): void
    {
        if(this.isRoomEngineReady) this._roomEngine.updateRoomObjectUserAction(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, action, value, parameter);
    }

    public updateObjectStuffData(stuffData: IObjectData): void
    {
        if(this.isRoomEngineReady) this._roomEngine.updateRoomObjectFloor(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, null, null, stuffData.state, stuffData);
    }

    public changeRoomObjectState(): void
    {
        if(this.isRoomEngineReady)
        {
            this._automaticStateChange = false;

            if(this._currentPreviewObjectCategory !== RoomObjectCategory.UNIT)
            {
                this._roomEngine.changeObjectState(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory);
                this.updatePreviewRoomView(true);
            }
        }
    }

    public cycleAvatarAction(): void
    {
        if(!this.isRoomEngineReady || (this._currentPreviewMode !== 'avatar')) return;

        let nextAction = this._currentAvatarAction;

        do
        {
            nextAction = (nextAction + 1) % RoomPreviewer.AVATAR_ACTION_COUNT;
        }
        while(!this.isAvatarActionValidForDirection(nextAction, this._currentAvatarDirection));

        this._currentAvatarAction = nextAction;
        this.applyAvatarAction();
    }

    public setAutomaticStateChange(enabled: boolean): void
    {
        this._automaticStateChange = enabled;
    }

    public changeRoomObjectDirection(clockwise: boolean = true): void
    {
        if(this.isRoomEngineReady)
        {
            const roomObject = this._roomEngine.getRoomObject(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory);

            if(!roomObject) return;

            if(this._currentPreviewMode === 'avatar')
            {
                this.rotateAvatar(clockwise);
                return;
            }

            const direction = this._roomEngine.objectEventHandler.getValidRoomObjectDirection(roomObject, clockwise);

            switch(this._currentPreviewObjectCategory)
            {
                case RoomObjectCategory.FLOOR: {
                    const floorLocation = new Vector3d(RoomPreviewer.PREVIEW_OBJECT_LOCATION_X, RoomPreviewer.PREVIEW_OBJECT_LOCATION_Y);
                    const floorDirection = new Vector3d(direction, direction, direction);

                    this._roomEngine.updateRoomObjectFloor(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, floorLocation, floorDirection, null, null);
                    this._currentPreviewRectangle = null;
                    this.updatePreviewRoomView(true);
                    return;
                }
                case RoomObjectCategory.WALL: {
                    const wallDirection = (roomObject.getDirection().x === 90) ? 180 : 90;

                    roomObject.setDirection(new Vector3d(wallDirection));
                    this.updatePreviewWallItemLocation(roomObject);
                    this._currentPreviewRectangle = null;
                    this.updatePreviewRoomView(true);
                    return;
                }
            }
        }
    }

    private checkAutomaticRoomObjectStateChange(): void
    {
        if(this._automaticStateChange)
        {
            const time = GetTickerTime();

            if(time > (this._previousAutomaticStateChangeTime + RoomPreviewer.AUTOMATIC_STATE_CHANGE_INTERVAL))
            {
                this._previousAutomaticStateChangeTime = time;

                if(this.isRoomEngineReady) this._roomEngine.changeObjectState(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory);
            }
        }
    }

    public getRoomCanvas(width: number, height: number): Container
    {
        if(this.isRoomEngineReady)
        {
            const displayObject = this._roomEngine.getRoomInstanceDisplay(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, width, height, this._currentPreviewScale);

            if(displayObject) this.updateBackgroundFill(displayObject, width, height);

            // The mask is a white sprite the size of the canvas, so it clips nothing a
            // render target of the same size does not clip already - but a sprite mask makes
            // Pixi render the room into a target of its own and composite the result. Inside
            // that target there is nothing under the room, so furni layers declared `ink=ADD`
            // add to nothing and their black plate comes out opaque over the fill below.
            this._roomEngine.setRoomInstanceRenderingCanvasMask(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, false);

            this.applyPreviewCanvasScale();

            const geometry = this._roomEngine.getRoomInstanceGeometry(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);

            if(geometry) geometry.adjustLocation(new Vector3d(RoomPreviewer.PREVIEW_OBJECT_LOCATION_X, RoomPreviewer.PREVIEW_OBJECT_LOCATION_Y, 0), 30);

            this._currentPreviewCanvasWidth = width;
            this._currentPreviewCanvasHeight = height;

            return displayObject;
        }

        return null;
    }

    public modifyRoomCanvas(width: number, height: number): void
    {
        if(this.isRoomEngineReady)
        {
            this._currentPreviewCanvasWidth = width;
            this._currentPreviewCanvasHeight = height;

            this.applyBackgroundFill();

            this._roomEngine.initializeRoomInstanceRenderingCanvas(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, width, height);

            // A rebuilt canvas is back at scale 1.
            this.applyPreviewCanvasScale();
        }
    }

    public get previewCanvasScale(): number
    {
        return this._previewCanvasScale;
    }

    /**
     * How much of the room the canvas shows: 2 draws the room at twice the size, for a
     * stage too narrow to read the item at room scale. Only the room display is scaled,
     * so the background picture stays at its own resolution - scaling the whole canvas
     * in CSS instead turns the picture to grain.
     */
    public set previewCanvasScale(scale: number)
    {
        if(this._previewCanvasScale === scale) return;

        this._previewCanvasScale = scale;
        this._currentPreviewRectangle = null;

        this.applyPreviewCanvasScale();
        this.applyBackgroundFill();
        this.updatePreviewRoomView(true);
    }

    private applyPreviewCanvasScale(): void
    {
        if(!this.isRoomEngineReady) return;

        this._roomEngine.setRoomInstanceRenderingCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, this._previewCanvasScale, null, null, false, true);
    }

    public set addViewOffset(point: Point)
    {
        this._addViewOffset = point;
    }

    public get addViewOffset(): Point
    {
        return this._addViewOffset;
    }

    public set centerWallItems(value: boolean)
    {
        this._centerWallItems = value;
    }

    public get previewAnchor(): IRoomPreviewAnchor | null
    {
        return this._previewAnchor;
    }

    /**
     * Pins the camera to the room instead of framing it on the preview object.
     *
     * getCanvasOffset otherwise centres the object's bounding rectangle, nudges the
     * result by up to 15 pixels depending on how tall the object is, carries that
     * rectangle over from previously previewed objects, and eases towards the target
     * ten pixels a frame. That is right for a preview that is only the object, and
     * wrong for one drawn over a fixed backdrop: every object lands somewhere else.
     *
     * With an anchor set, the offset IS the anchor, so the tile the object stands on
     * is always the same pixel whatever the object is. `null` restores the framing
     * above, which is what every other previewer in the client uses.
     */
    public set previewAnchor(point: IRoomPreviewAnchor | null)
    {
        this._previewAnchor = point;
    }

    public get centerPreviewObject(): boolean
    {
        return this._centerPreviewObject;
    }

    /**
     * Puts the middle of the object's box in the middle of the visible band, whatever
     * the object is, in one step.
     *
     * The anchor pins the tile, so an object sits as high above the band's middle as it
     * is tall; the default framing centres the object but nudges it by its height and
     * eases there ten pixels a frame. Here the offset follows from the box alone, and
     * the anchor, if one is set, only stands in until the box has been measured.
     */
    public set centerPreviewObject(value: boolean)
    {
        this._centerPreviewObject = value;
    }

    public get visibleCanvasHeight(): number
    {
        return this._visibleCanvasHeight;
    }

    /**
     * How many of the canvas' rows the page actually shows, centred on the canvas.
     *
     * The catalog draws into a canvas taller than the box it sits in, so the backdrop
     * covers the box at any window height, and the box crops the rest. Furniture tall
     * enough to reach past the crop lost its top: it stands on the anchored tile at the
     * middle of the canvas and grows upwards, into rows nobody sees, while the rows
     * below the tile stay empty. Told how tall the visible band is, the anchor gives way
     * for the objects that reach that far up (see lowerAnchorIntoView).
     *
     * 0, the default, means the whole canvas is on screen and the anchor is used as is.
     */
    public set visibleCanvasHeight(height: number)
    {
        this._visibleCanvasHeight = Math.max(0, height);
    }

    public updatePreviewObjectBoundingRectangle(point: Point = null): void
    {
        if(!point) point = new Point(0, 0);

        const objectBounds = this._roomEngine.getRoomObjectBoundingRectangle(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory, RoomPreviewer.PREVIEW_CANVAS_ID);

        // The engine reports the rectangle the object was last drawn at, offset included.
        // Kept without the offset it is where the object would land for any other one,
        // which is what the anchor clamp in getCanvasOffset asks it for.
        this._previewObjectBounds = objectBounds ? new Rectangle(objectBounds.x - point.x, objectBounds.y - point.y, objectBounds.width, objectBounds.height) : null;

        if(objectBounds && point)
        {
            objectBounds.x += -(this._currentPreviewCanvasWidth >> 1);
            objectBounds.y += -(this._currentPreviewCanvasHeight >> 1);

            objectBounds.x += -(point.x);
            objectBounds.y += -(point.y);

            if(!this._currentPreviewRectangle)
            {
                this._currentPreviewRectangle = objectBounds;
            }
            else
            {
                const bounds = this._currentPreviewRectangle.clone().enlarge(objectBounds);

                if(((((bounds.width - this._currentPreviewRectangle.width) > ((this._currentPreviewCanvasWidth - this._currentPreviewRectangle.width) >> 1)) || ((bounds.height - this._currentPreviewRectangle.height) > ((this._currentPreviewCanvasHeight - this._currentPreviewRectangle.height) >> 1))) || (this._currentPreviewRectangle.width < 1)) || (this._currentPreviewRectangle.height < 1)) this._currentPreviewRectangle = bounds;
            }
        }
    }

    private validatePreviewSize(point: Point): Point
    {
        if(((this._currentPreviewRectangle.width < 1) || (this._currentPreviewRectangle.height < 1)))
        {
            return point;
        }

        if(this.isRoomEngineReady)
        {
            const geometry = this._roomEngine.getRoomInstanceGeometry(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);

            if((this._currentPreviewRectangle.width > (this._currentPreviewCanvasWidth * (1 + RoomPreviewer.ALLOWED_IMAGE_CUT))) || (this._currentPreviewRectangle.height > (this._currentPreviewCanvasHeight * (1 + RoomPreviewer.ALLOWED_IMAGE_CUT))))
            {
                if(RoomPreviewer.ZOOM_ENABLED)
                {
                    // Half of what this previewer draws at, not a flat 0.5: a stage that
                    // asked for 2 falls back to room scale rather than to a thumbnail.
                    if(this._roomEngine.getRoomInstanceRenderingCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID) !== (this._previewCanvasScale / 2))
                    {
                        this._roomEngine.setRoomInstanceRenderingCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, (this._previewCanvasScale / 2), null, null, false, true);

                        this._currentPreviewScale = RoomPreviewer.SCALE_SMALL;
                        this._currentPreviewNeedsZoomOut = true;

                        point.x = (point.x >> 1);
                        point.y = (point.y >> 1);

                        this._currentPreviewRectangle.x = (this._currentPreviewRectangle.x >> 2);
                        this._currentPreviewRectangle.y = (this._currentPreviewRectangle.y >> 2);
                        this._currentPreviewRectangle.width = (this._currentPreviewRectangle.width >> 2);
                        this._currentPreviewRectangle.height = (this._currentPreviewRectangle.height >> 2);
                    }
                }
                else
                {
                    if(geometry.isZoomedIn())
                    {
                        geometry.performZoomOut();

                        this._currentPreviewScale = RoomPreviewer.SCALE_SMALL;
                        this._currentPreviewNeedsZoomOut = true;
                    }
                }
            }

            else if(
                !this._currentPreviewNeedsZoomOut &&
                ((this._currentPreviewRectangle.width << 1) < ((this._currentPreviewCanvasWidth * (1 + RoomPreviewer.ALLOWED_IMAGE_CUT)) - 5)) &&
                ((this._currentPreviewRectangle.height << 1) < ((this._currentPreviewCanvasHeight * (1 + RoomPreviewer.ALLOWED_IMAGE_CUT)) - 5))
            )
            {
                if(RoomPreviewer.ZOOM_ENABLED)
                {
                    if(this._roomEngine.getRoomInstanceRenderingCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID) !== this._previewCanvasScale)
                    {
                        this._roomEngine.setRoomInstanceRenderingCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, this._previewCanvasScale, null, null, false, true);

                        this._currentPreviewScale = RoomPreviewer.SCALE_NORMAL;
                    }
                }
                else
                {
                    if(!geometry.isZoomedIn())
                    {
                        geometry.performZoomIn();

                        this._currentPreviewScale = RoomPreviewer.SCALE_NORMAL;
                    }
                }
            }
        }

        this.refreshPreviewCapabilities();

        return point;
    }

    public zoomIn(): void
    {
        if(this.isRoomEngineReady)
        {
            if(RoomPreviewer.ZOOM_ENABLED)
            {
                this._roomEngine.setRoomInstanceRenderingCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, this._previewCanvasScale, null, null, false, true);
            }
            else
            {
                const geometry = this._roomEngine.getRoomInstanceGeometry(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);

                geometry.performZoomIn();
            }
        }

        this._currentPreviewScale = RoomPreviewer.SCALE_NORMAL;
        this._currentPreviewNeedsZoomOut = false;
        this._currentPreviewRectangle = null;
        this.refreshPreviewCapabilities();
        this.updatePreviewRoomView(true);
    }

    public zoomOut(): void
    {
        if(this.isRoomEngineReady)
        {
            if(RoomPreviewer.ZOOM_ENABLED)
            {
                this._roomEngine.setRoomInstanceRenderingCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, (this._previewCanvasScale / 2), null, null, false, true);
            }
            else
            {
                const geometry = this._roomEngine.getRoomInstanceGeometry(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);

                geometry.performZoomOut();
            }
        }

        this._currentPreviewScale = RoomPreviewer.SCALE_SMALL;
        this._currentPreviewNeedsZoomOut = true;
        this._currentPreviewRectangle = null;
        this.refreshPreviewCapabilities();
        this.updatePreviewRoomView(true);
    }

    public updateAvatarDirection(direction: number, headDirection: number): void
    {
        this._currentAvatarDirection = this.normalizeAvatarDirection(direction);
        this._currentAvatarHeadDirection = this.normalizeAvatarDirection(headDirection);
        this.updateAvatarDirectionAndLocation(this._currentAvatarDirection, this._currentAvatarHeadDirection);
    }

    public updateAvatarDirectionAndLocation(direction: number, headDirection: number, location: IVector3D = null): void
    {
        if(!this.isRoomEngineReady) return;

        const avatarLocation = location || new Vector3d(RoomPreviewer.PREVIEW_OBJECT_LOCATION_X, RoomPreviewer.PREVIEW_OBJECT_LOCATION_Y, 0);

        this._roomEngine.updateRoomObjectUserLocation(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, avatarLocation, avatarLocation, false, 0, new Vector3d((direction * 45), 0, 0), (headDirection * 45));
    }

    private resetAvatarPreviewState(): void
    {
        this._currentAvatarAction = RoomPreviewer.AVATAR_ACTION_STAND;
        this._currentAvatarDirection = 2;
        this._currentAvatarHeadDirection = 3;
    }

    private normalizeAvatarDirection(direction: number): number
    {
        return ((direction % 8) + 8) % 8;
    }

    private isAvatarActionValidForDirection(action: number, direction: number): boolean
    {
        if(action === RoomPreviewer.AVATAR_ACTION_SIT) return ((direction % 2) === 0);
        if(action === RoomPreviewer.AVATAR_ACTION_LAY) return (direction === 0) || (direction === 2);

        return true;
    }

    private getAvatarActionLocation(): IVector3D
    {
        if(this._currentAvatarAction === RoomPreviewer.AVATAR_ACTION_SIT) return new Vector3d(2, 2, 0.55);
        if(this._currentAvatarAction === RoomPreviewer.AVATAR_ACTION_LAY) return new Vector3d(1, 1, 0);

        return null;
    }

    private applyAvatarAction(): void
    {
        this.updateObjectUserAction(RoomObjectVariable.FIGURE_DANCE, 0);
        this.updateObjectUserAction(RoomObjectVariable.FIGURE_EXPRESSION, 0);

        switch(this._currentAvatarAction)
        {
            case RoomPreviewer.AVATAR_ACTION_WALK:
                this.updateUserPosture(AvatarAction.POSTURE_WALK);
                break;
            case RoomPreviewer.AVATAR_ACTION_DANCE:
                this.updateUserPosture(AvatarAction.POSTURE_STAND);
                this.updateObjectUserAction(RoomObjectVariable.FIGURE_DANCE, 1);
                break;
            case RoomPreviewer.AVATAR_ACTION_SIT:
                this.updateUserPosture(AvatarAction.POSTURE_SIT);
                break;
            case RoomPreviewer.AVATAR_ACTION_LAY:
                this.updateUserPosture(AvatarAction.POSTURE_LAY);
                break;
            case RoomPreviewer.AVATAR_ACTION_WAVE:
                this.updateUserPosture(AvatarAction.POSTURE_STAND);
                this.updateObjectUserAction(RoomObjectVariable.FIGURE_EXPRESSION, AvatarAction.getExpressionId(AvatarAction.EXPRESSION_WAVE));
                break;
            default:
                this.updateUserPosture(AvatarAction.POSTURE_STAND);
                break;
        }

        this.updateAvatarDirectionAndLocation(this._currentAvatarDirection, this._currentAvatarHeadDirection, this.getAvatarActionLocation());
        this.updatePreviewRoomView(true);
    }

    private rotateAvatar(clockwise: boolean): void
    {
        let step = clockwise ? 1 : -1;
        let nextDirection = this.normalizeAvatarDirection(this._currentAvatarDirection + step);

        if((this._currentAvatarAction === RoomPreviewer.AVATAR_ACTION_SIT) && ((nextDirection % 2) !== 0))
        {
            step *= 2;
            nextDirection = this.normalizeAvatarDirection(this._currentAvatarDirection + step);
        }
        else if((this._currentAvatarAction === RoomPreviewer.AVATAR_ACTION_LAY) && !this.isAvatarActionValidForDirection(this._currentAvatarAction, nextDirection))
        {
            nextDirection = (this._currentAvatarDirection === 0) ? 2 : 0;
        }

        this._currentAvatarDirection = nextDirection;
        this._currentAvatarHeadDirection = nextDirection;
        this.updateAvatarDirectionAndLocation(nextDirection, nextDirection, this.getAvatarActionLocation());
        this.updatePreviewRoomView(true);
    }

    public updateObjectRoom(floorType: string = null, wallType: string = null, landscapeType: string = null, forceUpdate: boolean = false): boolean
    {
        if(this.isRoomEngineReady) return this._roomEngine.updateRoomInstancePlaneType(this._previewRoomId, floorType, wallType, landscapeType, forceUpdate);

        return false;
    }

    public updateRoomWallsAndFloorVisibility(wallsVisible: boolean, floorsVisible: boolean = true): void
    {
        if(this.isRoomEngineReady) this._roomEngine.updateRoomInstancePlaneVisibility(this._previewRoomId, wallsVisible, floorsVisible);
    }

    /**
     * The anchor, lowered until a tall object reads as standing in the visible band.
     *
     * Objects reach as far above the tile they stand on as they are tall, so past a
     * certain height the anchor leaves them pinned against the top of the band - behind
     * the caption card, or cut - with the rows below the tile empty. One that gets within
     * PREVIEW_CROP_TOLERANCE of that edge is centred in the band instead, and never
     * lowered past the rows it has left below it: what cannot fit stays cut at the top
     * rather than traded for the bottom.
     *
     * The same in the other direction: a band short enough to leave the anchored tile at
     * its bottom edge (a phone held sideways) has the object raised to its middle, and
     * never past the top of the band.
     *
     * Everything that clears both edges is left exactly on the anchored tile, which is what
     * keeps offers standing on the same spot of the backdrop.
     */
    private lowerAnchorIntoView(anchor: IRoomPreviewAnchor): Point
    {
        const bounds = this._previewObjectBounds;

        if(!bounds || (bounds.height < 1) || (this._visibleCanvasHeight < 1) || (this._visibleCanvasHeight >= this._currentPreviewCanvasHeight)) return new Point(anchor.x, anchor.y);

        const margin = ((this._currentPreviewCanvasHeight - this._visibleCanvasHeight) / 2);
        const top = (bounds.top + anchor.y);
        const bottom = (bounds.bottom + anchor.y);
        const reachesTop = (top <= (margin + RoomPreviewer.PREVIEW_CROP_TOLERANCE));
        const reachesBottom = (bottom >= ((this._currentPreviewCanvasHeight - margin) - RoomPreviewer.PREVIEW_CROP_TOLERANCE));

        if(!reachesTop && !reachesBottom) return new Point(anchor.x, anchor.y);

        const centred = (margin + Math.max(0, ((this._visibleCanvasHeight - bounds.height) / 2)));

        if(reachesTop)
        {
            const room = ((this._currentPreviewCanvasHeight - margin) - bottom);

            return new Point(anchor.x, (anchor.y + Math.max(0, Math.min(Math.floor(centred - top), Math.floor(room)))));
        }

        return new Point(anchor.x, (anchor.y + Math.min(0, Math.max(Math.ceil(centred - top), Math.ceil(margin - top)))));
    }

    /**
     * The anchor, moved so that drawing at the canvas's current scale magnifies the room
     * about the middle of the canvas.
     *
     * The engine scales the room display about the offset but adds half the canvas to
     * the room's own coordinates unscaled, so at scale 2 the centre tile lands a whole
     * canvas further right and down. Pulling the offset back by (1 - scale) * half the
     * canvas puts it back over the pixel scale 1 drew it on.
     *
     * The scale is read off the canvas, not off previewCanvasScale: validatePreviewSize
     * halves the canvas for an object too big for it, and an anchor still moved for the
     * full scale then throws that object half a canvas up and to the left.
     */
    private scaleAnchorToCanvas(anchor: IRoomPreviewAnchor): Point
    {
        const scale = this._roomEngine.getRoomInstanceRenderingCanvasScale(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);

        if(scale === 1) return new Point(anchor.x, anchor.y);

        return new Point(
            Math.floor((scale * anchor.x) + ((1 - scale) * (this._currentPreviewCanvasWidth / 2))),
            Math.floor((scale * anchor.y) + ((1 - scale) * (this._currentPreviewCanvasHeight / 2))));
    }

    /**
     * The offset that centres the object's box in the visible band, or the fallback
     * while there is no box yet.
     *
     * _currentPreviewRectangle is the box relative to the canvas middle with no offset
     * applied, and it only grows on a change bigger than the room left around it, so an
     * animation does not make the object wander.
     */
    private centrePreviewObject(fallback: Point): Point
    {
        const rectangle = this._currentPreviewRectangle;

        if(!rectangle || (rectangle.width < 1) || (rectangle.height < 1)) return fallback;

        const cropped = ((this._visibleCanvasHeight > 0) && (this._visibleCanvasHeight < this._currentPreviewCanvasHeight));
        const visible = (cropped ? this._visibleCanvasHeight : this._currentPreviewCanvasHeight);
        const margin = ((this._currentPreviewCanvasHeight - visible) / 2);

        return new Point(
            Math.round(-((rectangle.left + rectangle.right) / 2)),
            Math.round(((margin + (visible / 2)) - (this._currentPreviewCanvasHeight / 2)) - ((rectangle.top + rectangle.bottom) / 2)));
    }

    private getCanvasOffset(point: Point): Point
    {
        if(this._previewAnchor || this._centerPreviewObject)
        {
            const anchor = (this._previewAnchor ? this.lowerAnchorIntoView(this.scaleAnchorToCanvas(this._previewAnchor)) : point);
            const target = (this._centerPreviewObject ? this.centrePreviewObject(anchor) : anchor);

            if((point.x === target.x) && (point.y === target.y)) return null;

            return target;
        }

        if(this._centerWallItems && (this._currentPreviewObjectCategory === RoomObjectCategory.WALL) && ((this._currentPreviewRectangle.width < 1) || (this._currentPreviewRectangle.height < 1)))
        {
            if(this._addViewOffset.x !== point.x) return new Point(this._addViewOffset.x, point.y);

            return null;
        }

        if(((this._currentPreviewRectangle.width < 1) || (this._currentPreviewRectangle.height < 1))) return point;

        let x = (this._centerWallItems && (this._currentPreviewObjectCategory === RoomObjectCategory.WALL))
            ? this._addViewOffset.x
            : (-(this._currentPreviewRectangle.left + this._currentPreviewRectangle.right) >> 1);
        let y = (-(this._currentPreviewRectangle.top + this._currentPreviewRectangle.bottom) >> 1);
        const height = ((this._currentPreviewCanvasHeight - this._currentPreviewRectangle.height) >> 1);

        if(height > 10)
        {
            y = (y + Math.min(15, (height - 10)));
        }
        else
        {
            if(this._currentPreviewObjectCategory !== RoomObjectCategory.UNIT)
            {
                y = (y + (5 - Math.max(0, (height / 2))));
            }
            else
            {
                y = (y - (5 - Math.min(0, (height / 2))));
            }
        }

        y = (y + this._addViewOffset.y);
        if(!this._centerWallItems || (this._currentPreviewObjectCategory !== RoomObjectCategory.WALL)) x = (x + this._addViewOffset.x);

        const offsetX = (x - point.x);
        const offsetY = (y - point.y);

        if((offsetX !== 0) || (offsetY !== 0))
        {
            const distance = Math.sqrt(((offsetX * offsetX) + (offsetY * offsetY)));

            if(distance > 10)
            {
                x = (point.x + ((offsetX * 10) / distance));
                y = (point.y + ((offsetY * 10) / distance));
            }

            return new Point(x, y);
        }

        return null;
    }

    public updatePreviewRoomView(force: boolean = false): void
    {
        if(this._disableUpdate && !force) return;

        this.checkAutomaticRoomObjectStateChange();

        if(this.isRoomEngineReady)
        {
            let offset = this._roomEngine.getRoomInstanceRenderingCanvasOffset(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);

            if(offset)
            {
                this.updatePreviewObjectBoundingRectangle(offset);

                if(this._currentPreviewRectangle)
                {
                    const scale = this._currentPreviewScale;

                    offset = this.validatePreviewSize(offset);

                    const canvasOffset = this.getCanvasOffset(offset);

                    if(canvasOffset)
                    {
                        this._roomEngine.setRoomInstanceRenderingCanvasOffset(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID, canvasOffset);
                    }

                    if(this._currentPreviewScale !== scale) this._currentPreviewRectangle = null;
                }
            }
        }
    }

    private onRoomInitializedonRoomInitialized(event: RoomEngineEvent): void
    {
        if(!event) return;

        switch(event.type)
        {
            case RoomEngineEvent.INITIALIZED:
                if((event.roomId === this._previewRoomId) && this.isRoomEngineReady)
                {
                    this._roomEngine.updateRoomInstancePlaneType(this._previewRoomId, '110', '99999');
                }
                return;
        }
    }

    private onRoomObjectAdded(event: RoomEngineObjectEvent): void
    {
        if((event.roomId === this._previewRoomId) && (event.objectId === RoomPreviewer.PREVIEW_OBJECT_ID) && (event.category === this._currentPreviewObjectCategory))
        {
            this._currentPreviewRectangle = null;
            this._currentPreviewNeedsZoomOut = false;

            const roomObject = this._roomEngine.getRoomObject(event.roomId, event.objectId, event.category);

            if(roomObject) this.applyInvisibleLayerState(roomObject);

            if(roomObject && (event.category === RoomObjectCategory.WALL)) this.updatePreviewWallItemLocation(roomObject);

            this.refreshPreviewCapabilities();
        }
    }

    private applyInvisibleLayerState(roomObject: IRoomObjectController): void
    {
        if(!roomObject?.model) return;

        roomObject.model.setValue(RoomObjectVariable.FURNITURE_INVISIBLE_LAYER, 1);
    }

    private updatePreviewWallItemLocation(roomObject: IRoomObjectController): void
    {
        if(!roomObject) return;

        const mirrored = ((((roomObject.getDirection().x % 360) + 360) % 360) === 180);
        const x = mirrored ? RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.y : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.x;
        const y = mirrored ? RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.x : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.y;
        const sizeZ = roomObject.model?.getValue<number>(RoomObjectVariable.FURNITURE_SIZE_Z);
        const centerZ = roomObject.model?.getValue<number>(RoomObjectVariable.FURNITURE_CENTER_Z);
        const currentZ = roomObject.getLocation()?.z;
        const z = (Number.isFinite(sizeZ) && Number.isFinite(centerZ))
            ? (((3.6 - sizeZ) / 2) + centerZ)
            : (Number.isFinite(currentZ) ? currentZ : RoomPreviewer.PREVIEW_WALL_ITEM_LOCATION.z);

        this._roomEngine.updateRoomObjectWallLocation(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, new Vector3d(x, y, z));
    }

    public getRenderingCanvas(): IRoomRenderingCanvas
    {
        const renderingCanvas = this._roomEngine.getRoomInstanceRenderingCanvas(this._previewRoomId, RoomPreviewer.PREVIEW_CANVAS_ID);

        if(!renderingCanvas) return null;

        return renderingCanvas;
    }

    public getGenericRoomObjectImage(type: string, value: string, direction: IVector3D, scale: number, listener: IGetImageListener, bgColor: number = 0, extras: string = null, objectData: IObjectData = null, state: number = -1, frame: number = -1, posture: string = null): IImageResult
    {
        if(this.isRoomEngineReady)
        {
            return this._roomEngine.getGenericRoomObjectImage(type, value, direction, scale, listener, bgColor, extras, objectData, state, frame, posture);
        }

        return null;
    }

    public getRoomObjectImage(direction: IVector3D, scale: number, listener: IGetImageListener, bgColor: number = 0): IImageResult
    {
        if(this.isRoomEngineReady)
        {
            return this._roomEngine.getRoomObjectImage(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory, direction, scale, listener, bgColor);
        }

        return null;
    }

    public getRoomObjectCurrentImage(): Texture
    {
        if(this.isRoomEngineReady)
        {
            const roomObject = this._roomEngine.getRoomObject(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory);

            if(roomObject && roomObject.visualization) return roomObject.visualization.getImage();
        }

        return null;
    }

    public getRoomPreviewObject(): IRoomObjectController
    {
        if(this.isRoomEngineReady)
        {
            const roomObject = this._roomEngine.getRoomObject(this._previewRoomId, RoomPreviewer.PREVIEW_OBJECT_ID, this._currentPreviewObjectCategory);

            if(roomObject) return roomObject;
        }

        return null;
    }

    public getRoomPreviewOwnRoomObject(): IRoomObjectController
    {
        if(this.isRoomEngineReady)
        {
            const roomObject = this._roomEngine.getRoomObject(this._previewRoomId, RoomEngine.ROOM_OBJECT_ID, RoomObjectCategory.ROOM);

            if(roomObject) return roomObject;
        }

        return null;
    }

    public get isRoomEngineReady(): boolean
    {
        return true;
    }

    public get roomId(): number
    {
        return this._previewRoomId;
    }

    public get backgroundColor(): number | null
    {
        return this._backgroundColor;
    }

    /**
     * `null` lays no fill at all, leaving the canvas transparent where the room does
     * not draw. See `backgroundImageUrl` for why a picture behind the canvas is not
     * the same thing as a picture in it.
     */
    public get disableUpdate(): boolean
    {
        return this._disableUpdate;
    }

    /** While set, the preview only redraws when the caller asks for it. */
    public set disableUpdate(flag: boolean)
    {
        this._disableUpdate = flag;
    }

    public set backgroundColor(color: number | null)
    {
        this._backgroundColor = color;

        this.applyBackgroundFill();
    }

    public get backgroundImageUrl(): string
    {
        return this._backgroundImageUrl;
    }

    /**
     * A picture laid under the room, covering the canvas and magnified with it.
     *
     * Furniture layers declared `ink=ADD` - every furni that lights up - add their pixels
     * to what is behind them, which is how the black plate of a lit sign disappears in a
     * room. On a transparent canvas there is nothing to add to and the plate comes out
     * opaque black, so a caller that wants a picture behind the room has to put it in the
     * canvas rather than behind the canvas.
     */
    public set backgroundImageUrl(url: string)
    {
        if(this._backgroundImageUrl === url) return;

        this._backgroundImageUrl = url;
        this._backgroundImageTexture = null;

        if(!url)
        {
            // Built around the picture's texture, so it goes with it.
            this.releaseBackgroundSprite();
            this.applyBackgroundFill();

            return;
        }

        const image = new Image();

        image.onload = () =>
        {
            if(this._backgroundImageUrl !== url) return;

            // A photo, not pixel art: sampled linear with mipmaps, or shrinking it to a
            // small stage with the renderer's nearest default leaves it grainy.
            this._backgroundImageTexture = new Texture({ source: new ImageSource({ resource: image, scaleMode: 'linear', autoGenerateMipmaps: true }) });

            this.applyBackgroundFill();
        };

        image.src = url;
    }

    public get backgroundImageFocus(): Point
    {
        return this._backgroundImageFocus;
    }

    /**
     * Which point of the picture stays in view when cover cropping cuts it: 0/0 the
     * top-left corner, 1/1 the bottom-right, 0.5/0.5 (the default) its centre.
     */
    public set backgroundImageFocus(focus: { x: number; y: number })
    {
        this._backgroundImageFocus = new Point(Math.min(Math.max(focus.x, 0), 1), Math.min(Math.max(focus.y, 0), 1));

        this.applyBackgroundFill();
    }

    public get backgroundImageFollowsZoom(): boolean
    {
        return this._backgroundImageFollowsZoom;
    }

    /**
     * On, the picture is magnified with the room (previewCanvasScale), as a backdrop
     * that is part of the scene; off, it just covers the canvas once, however big the
     * avatar is drawn over it.
     */
    public set backgroundImageFollowsZoom(follows: boolean)
    {
        this._backgroundImageFollowsZoom = follows;

        this.applyBackgroundFill();
    }

    private releaseBackgroundSprite(): void
    {
        if(this._backgroundSprite)
        {
            this._backgroundSprite.destroy();
            this._backgroundSprite = null;
        }

        this._backgroundDrawnTexture?.destroy(true);
        this._backgroundDrawnTexture = null;
        this._backgroundDrawnPicture = null;
    }

    /**
     * Hands the sprite the picture at the size it is drawn at, so the GPU lays it one pixel
     * on one. Left to shrink it, the GPU blends in a smaller mip level stretched back up,
     * and a stretched thin diagonal - the grout of the stage floor - comes out beaded at
     * every size but an exact halving, the one the catalog happens to land on.
     */
    private drawBackgroundPicture(picture: Texture, width: number, height: number): void
    {
        const stale = this._backgroundDrawnTexture;

        if(!stale || (this._backgroundDrawnPicture !== picture) || (stale.width !== width) || (stale.height !== height))
        {
            const image = (picture.source?.resource as CanvasImageSource);
            const resampled = ((image && ((picture.width !== width) || (picture.height !== height))) ? RoomPreviewer.resamplePicture(image, picture.width, picture.height, width, height) : null);

            this._backgroundDrawnTexture = (resampled ? new Texture({ source: new ImageSource({ resource: resampled, scaleMode: 'linear' }) }) : null);
            this._backgroundDrawnPicture = picture;
        }

        const drawn = (this._backgroundDrawnTexture ?? picture);

        if(this._backgroundSprite.texture !== drawn) this._backgroundSprite.texture = drawn;

        if(stale && (stale !== this._backgroundDrawnTexture)) stale.destroy(true);
    }

    private static resamplePicture(picture: CanvasImageSource, pictureWidth: number, pictureHeight: number, width: number, height: number): HTMLCanvasElement
    {
        let source = picture;
        let sourceWidth = pictureWidth;
        let sourceHeight = pictureHeight;

        const draw = (toWidth: number, toHeight: number): boolean =>
        {
            const canvas = document.createElement('canvas');

            canvas.width = toWidth;
            canvas.height = toHeight;

            const context = canvas.getContext('2d');

            if(!context) return false;

            context.imageSmoothingQuality = 'high';
            context.drawImage(source, 0, 0, sourceWidth, sourceHeight, 0, 0, toWidth, toHeight);

            source = canvas;
            sourceWidth = toWidth;
            sourceHeight = toHeight;

            return true;
        };

        // Halved for as long as that leaves it big enough: shrinking by more than half in
        // one go skips pixels in some browsers, by exactly half it averages them in all.
        while(((sourceWidth / 2) >= width) && ((sourceHeight / 2) >= height))
        {
            if(!draw(Math.ceil(sourceWidth / 2), Math.ceil(sourceHeight / 2))) return null;
        }

        if(((sourceWidth !== width) || (sourceHeight !== height)) && !draw(width, height)) return null;

        return (source as HTMLCanvasElement);
    }

    private applyBackgroundFill(): void
    {
        const master = this.getRenderingCanvas()?.master;

        if(master) this.updateBackgroundFill(master, this._currentPreviewCanvasWidth, this._currentPreviewCanvasHeight);
    }

    private updateBackgroundFill(display: Container, width: number, height: number): void
    {
        const texture = this._backgroundImageTexture;

        if(!texture && (this._backgroundColor === null))
        {
            this.releaseBackgroundSprite();

            return;
        }

        if(!this._backgroundSprite || this._backgroundSprite.destroyed || (this._backgroundSprite.parent !== display))
        {
            // The canvas rebuilds its master on dispose, taking the old sprite with it.
            this._backgroundSprite = new Sprite(texture ?? Texture.WHITE);

            display.addChildAt(this._backgroundSprite, 0);
        }

        if(texture)
        {
            // Cover: the room is drawn over every pixel of the canvas, never over a gap.
            // Magnified with the room, about the same centre, so the two keep moving
            // together; the picture is drawn from its own pixels, so it stays sharp where
            // scaling the finished canvas in CSS turned it to grain. On whole pixels, or
            // the picture resampled to this size would be resampled again on the way out.
            const scale = (Math.max((width / texture.width), (height / texture.height)) * (this._backgroundImageFollowsZoom ? this._previewCanvasScale : 1));
            const drawnWidth = Math.max(width, Math.round(texture.width * scale));
            const drawnHeight = Math.max(height, Math.round(texture.height * scale));

            this.drawBackgroundPicture(texture, drawnWidth, drawnHeight);

            this._backgroundSprite.tint = 0xFFFFFF;
            this._backgroundSprite.width = drawnWidth;
            this._backgroundSprite.height = drawnHeight;
            this._backgroundSprite.position.set(Math.round((width - drawnWidth) * this._backgroundImageFocus.x), Math.round((height - drawnHeight) * this._backgroundImageFocus.y));

            return;
        }

        this._backgroundSprite.tint = this._backgroundColor;
        this._backgroundSprite.width = width;
        this._backgroundSprite.height = height;
        this._backgroundSprite.position.set(0, 0);
    }

    public get width(): number
    {
        return this._currentPreviewCanvasWidth;
    }

    public get height(): number
    {
        return this._currentPreviewCanvasHeight;
    }
}
