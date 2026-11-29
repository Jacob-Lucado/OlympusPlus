import { IMessageComposer } from '@volt/api';

export class EmuStatsRequestComposer implements IMessageComposer<[]>
{
    public getMessageArray(): [] { return []; }
    public dispose(): void { return; }
}
