import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { ReceptionImagesParser } from '../../parser/landingview/ReceptionImagesParser';

export class ReceptionImagesEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, ReceptionImagesParser);
    }

    public getParser(): ReceptionImagesParser
    {
        return this.parser as ReceptionImagesParser;
    }
}
