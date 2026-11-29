import { IMessageEvent } from '@volt/api';
import { MessageEvent } from '@volt/events';
import { SnowWarOnStageRunningParser } from '../../../parser/game/snowwar/SnowWarOnStageRunningParser';

export class SnowWarOnStageRunningEvent extends MessageEvent implements IMessageEvent
{
    constructor(callBack: Function)
    {
        super(callBack, SnowWarOnStageRunningParser);
    }

    public getParser(): SnowWarOnStageRunningParser
    {
        return this.parser as SnowWarOnStageRunningParser;
    }
}
