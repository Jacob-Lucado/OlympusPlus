import { IMessageComposer } from '@volt/api';

export class WheelOpenComposer implements IMessageComposer<[]>
{
    public getMessageArray(): [] { return []; }
    public dispose(): void { return; }
}
