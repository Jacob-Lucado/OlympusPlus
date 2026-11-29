import { IMessageComposer } from '@volt/api';

export class RequestBattlePassAdminComposer implements IMessageComposer<[]>
{
    public getMessageArray(): [] { return []; }
    public dispose(): void { return; }
}
