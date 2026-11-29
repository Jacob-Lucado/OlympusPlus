import { IMessageComposer } from '@volt/api';

export class RequestBattlePassComposer implements IMessageComposer<[]>
{
    public getMessageArray(): [] { return []; }
    public dispose(): void { return; }
}
