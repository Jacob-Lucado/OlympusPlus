import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarOnStageStartParser } from '../../../parser/game/snowwar/SnowWarOnStageStartParser';

export class SnowWarOnStageStartEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarOnStageStartParser);
    }

    public getParser(): SnowWarOnStageStartParser
    {
        return this.parser as SnowWarOnStageStartParser;
    }
}
