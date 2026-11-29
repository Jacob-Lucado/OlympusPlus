import { IMessageComposer } from '@volt/api';

export interface IBattlePassTaskEdit
{
    id: number; // 0 adds the task
    type: string;
    title: string;
    description: string;
    levels: { goal: number; points: number }[];
}

/* The whole list of a season, in display order: the server removes every task that is not in it. */
export class SaveBattlePassTasksComposer implements IMessageComposer<(number | string)[]>
{
    private _data: (number | string)[];

    constructor(seasonId: number, tasks: IBattlePassTaskEdit[])
    {
        const data: (number | string)[] = [ seasonId, tasks.length ];

        for(const task of tasks)
        {
            data.push(task.id, task.type, task.title, task.description, task.levels.length);

            for(const level of task.levels) data.push(level.goal, level.points);
        }

        this._data = data;
    }

    public getMessageArray(): (number | string)[] { return this._data; }
    public dispose(): void { return; }
}
