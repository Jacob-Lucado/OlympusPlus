import { IMessageComposer } from '@volt/api';

export class WheelAdminGetPrizesComposer implements IMessageComposer<[]>
{
    public getMessageArray(): [] { return []; }
    public dispose(): void { return; }
}
