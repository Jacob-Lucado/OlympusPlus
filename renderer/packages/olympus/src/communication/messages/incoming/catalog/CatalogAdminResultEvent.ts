import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { CatalogAdminResultMessageParser } from '../../parser/catalog/CatalogAdminResultMessageParser';

export class CatalogAdminResultEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, CatalogAdminResultMessageParser);
    }

    public getParser(): CatalogAdminResultMessageParser
    {
        return this.parser as CatalogAdminResultMessageParser;
    }
}
