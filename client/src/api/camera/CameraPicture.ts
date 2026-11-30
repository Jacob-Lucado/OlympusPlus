import { NitroTexture } from '@volt/renderer';

export class CameraPicture {
    constructor(
        public texture: NitroTexture,
        public imageUrl: string,
        /** The server's copy of this shot: effects and checkout are rendered from it. */
        public draftId: string = null
    ) {}
}
