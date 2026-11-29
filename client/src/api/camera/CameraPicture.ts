import { NitroTexture } from '@volt/renderer';

export class CameraPicture {
    constructor(
        public texture: NitroTexture,
        public imageUrl: string
    ) {}
}
