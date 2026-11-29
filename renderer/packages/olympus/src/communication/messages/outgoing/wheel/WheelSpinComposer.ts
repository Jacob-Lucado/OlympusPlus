import { IMessageComposer } from '@volt/api';

export class WheelSpinComposer implements IMessageComposer<[]>
{
    public getMessageArray(): [] { return []; }
    public dispose(): void { return; }
}
