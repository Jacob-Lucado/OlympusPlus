import { IMessageComposer } from '@volt/api';

export class WheelBuySpinComposer implements IMessageComposer<[]>
{
    public getMessageArray(): [] { return []; }
    public dispose(): void { return; }
}
