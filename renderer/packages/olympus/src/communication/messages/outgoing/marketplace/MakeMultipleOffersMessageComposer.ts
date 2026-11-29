import { IMessageComposer } from '@volt/api';

/**
 * Header 1551 `(price:int, furniType:int, itemIds:int[])`: one price for a batch of identical items.
 * `furniType` is 1 for a floor item and 2 for a wall item, as in `MakeOfferMessageComposer`.
 */
export class MakeMultipleOffersMessageComposer implements IMessageComposer<number[]>
{
    private _data: number[];

    constructor(credits: number, furniType: number, itemIds: number[])
    {
        const ids = itemIds || [];

        this._data = [credits, furniType, ids.length, ...ids];
    }

    public getMessageArray(): number[]
    {
        return this._data;
    }

    public dispose(): void
    {
        this._data = null;
    }
}
