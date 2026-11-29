import { IMessageComposer } from '@volt/api';

export class SoundboardRequestSettingsComposer implements IMessageComposer<[]>
{
    public getMessageArray(): [] { return []; }

    public dispose(): void { return; }
}
