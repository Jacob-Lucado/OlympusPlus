import { IMessageComposer } from '@volt/api';

export class CustomBadgeDeleteComposer implements IMessageComposer<ConstructorParameters<typeof CustomBadgeDeleteComposer>>
{
    private _data: ConstructorParameters<typeof CustomBadgeDeleteComposer>;

    constructor(badgeId: string)
    {
        this._data = [ badgeId ];
    }

    public getMessageArray()
    {
        return this._data;
    }

    public dispose(): void
    {
        return;
    }
}
