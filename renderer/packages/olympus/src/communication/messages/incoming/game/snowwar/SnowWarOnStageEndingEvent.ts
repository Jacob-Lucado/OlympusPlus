import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarOnStageEndingParser } from '../../../parser/game/snowwar/SnowWarOnStageEndingParser';

export class SnowWarOnStageEndingEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarOnStageEndingParser);
    }

    public getParser(): SnowWarOnStageEndingParser
    {
        return this.parser;
    }
}
