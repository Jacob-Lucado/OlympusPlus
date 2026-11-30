import {
    BattlePassAdminParser,
    RequestBattlePassAdminComposer,
    SaveBattlePassSeasonComposer,
    SaveBattlePassTasksComposer,
    SaveBattlePassTiersComposer
} from '@volt/renderer';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SendMessageComposer } from '../../api';
import {
    BattlePassAdminData,
    BattlePassEditorView,
    battlePassDateInput,
    battlePassDateSeconds,
    battlePassEditorSeason,
    battlePassSeasonProblem,
    battlePassTasksProblem,
    battlePassTiersProblem
} from './BattlePassEditorView';
import { battlePassTaskKinds } from './BattlePassTasksView';

vi.mock('../../api', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../api')>();

    return {
        ...actual,
        SendMessageComposer: vi.fn(),
        localizeWithFallback: (_key: string, fallback: string, parameters: string[] = null, replacements: string[] = null) =>
            (parameters ?? []).reduce((text, name, index) => text.replace(`%${name}%`, replacements[index]), fallback)
    };
});

vi.mock('../../common', () => ({
    NitroCardView: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    NitroCardContentView: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    NitroCardHeaderView: ({ headerText, onCloseClick }: { headerText: string; onCloseClick: () => void }) => (
        <div>
            <span>{headerText}</span>
            <button type="button" onClick={onCloseClick}>
                chiudi
            </button>
        </div>
    )
}));

// Whole minutes: the date fields do not carry seconds.
const minute = Math.floor(Date.now() / 60000) * 60;
const DAY = 86400;

const tierRow = (id: number, level: number, extra: Partial<{ premium: boolean; rewardType: string; amount: number; pointsType: number; data: string }> = {}) => ({
    id,
    level,
    premium: false,
    xpRequired: level * 400,
    rewardType: 'credits',
    amount: 100,
    pointsType: 0,
    data: '',
    ...extra
});

const seasons = [
    { id: 1, name: 'Season 1', description: 'Prima', startsAt: minute - 40 * DAY, endsAt: minute - DAY, tiers: [tierRow(1, 1)], tasks: [] },
    {
        id: 2,
        name: 'Season 2',
        description: 'Seconda',
        startsAt: minute - 3600,
        endsAt: minute + 30 * DAY,
        tiers: [tierRow(11, 1), tierRow(12, 1, { premium: true, rewardType: 'points', amount: 5, pointsType: 5 })],
        tasks: [
            {
                id: 21,
                type: 'visit_rooms',
                title: 'Giramondo',
                description: 'Entra in stanze diverse.',
                levels: [
                    { goal: 5, points: 50 },
                    { goal: 20, points: 100 }
                ]
            }
        ]
    }
];

const loaded: BattlePassAdminData = { result: BattlePassAdminParser.LOADED, seasons };
const sent = vi.mocked(SendMessageComposer);
const lastSent = <T,>(type: new (...args: never[]) => T): { args: unknown[] } => {
    const composer = sent.mock.calls[sent.mock.calls.length - 1][0];

    expect(composer).toBeInstanceOf(type);

    return composer as unknown as { args: unknown[] };
};

const change = (element: HTMLElement, value: string) => fireEvent.change(element, { target: { value } });
const openTab = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('BattlePass editor helpers', () => {
    it('turns seconds into the local value of a date field and back', () => {
        expect(battlePassDateSeconds(battlePassDateInput(minute))).toBe(minute);
        expect(battlePassDateInput(minute)).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
        expect(battlePassDateInput(0)).toBe('');
        expect(battlePassDateSeconds('')).toBe(0);
    });

    it('opens on the running season, else on the first, else on a new one', () => {
        expect(battlePassEditorSeason(seasons)).toBe(2);
        expect(battlePassEditorSeason([seasons[0]])).toBe(1);
        expect(battlePassEditorSeason([])).toBe(0);
    });

    it('names what the server would reject', () => {
        const season = { id: 0, name: 'Estate', description: '', startsAt: minute, endsAt: minute + DAY };

        expect(battlePassSeasonProblem(season)).toBeNull();
        expect(battlePassSeasonProblem({ ...season, name: '' })?.key).toBe('battlepass.editor.problem.name');
        expect(battlePassSeasonProblem({ ...season, endsAt: minute })?.key).toBe('battlepass.editor.problem.dates');
        expect(battlePassSeasonProblem({ ...season, startsAt: 0 })?.key).toBe('battlepass.editor.problem.dates');

        expect(battlePassTiersProblem(seasons[1].tiers)).toBeNull();
        expect(battlePassTiersProblem([tierRow(0, 0)])?.key).toBe('battlepass.editor.problem.level');
        expect(battlePassTiersProblem([tierRow(0, 1), tierRow(0, 1)])?.key).toBe('battlepass.editor.problem.slot');
        expect(battlePassTiersProblem([tierRow(0, 1, { rewardType: 'badge', data: ' ' })])?.key).toBe('battlepass.editor.problem.code');
        expect(battlePassTiersProblem([tierRow(0, 1, { rewardType: 'badge', amount: 0, data: 'ADM' })])).toBeNull();
        expect(battlePassTiersProblem([tierRow(0, 1, { amount: 0 })])?.key).toBe('battlepass.editor.problem.amount');
        expect(battlePassTiersProblem([tierRow(0, 1, { amount: 1_000_000 })])).toBeNull();
        expect(battlePassTiersProblem([tierRow(0, 1, { amount: 1_000_001 })])?.key).toBe('battlepass.editor.problem.max');
        expect(battlePassTiersProblem([{ ...tierRow(0, 1), xpRequired: 1_000_001 }])?.key).toBe('battlepass.editor.problem.max');
        expect(battlePassTiersProblem([tierRow(0, 1, { rewardType: 'furni', amount: 50, data: 'throne' })])).toBeNull();
        expect(battlePassTiersProblem([tierRow(0, 1, { rewardType: 'furni', amount: 51, data: 'throne' })])?.key).toBe('battlepass.editor.problem.furni_amount');

        const task = seasons[1].tasks[0];

        expect(battlePassTasksProblem([task])).toBeNull();
        expect(battlePassTasksProblem([{ ...task, title: ' ' }])?.key).toBe('battlepass.editor.problem.title');
        expect(battlePassTasksProblem([{ ...task, levels: [] }])?.key).toBe('battlepass.editor.problem.goals');
        expect(battlePassTasksProblem([{ ...task, levels: [{ goal: 0, points: 10 }] }])?.key).toBe('battlepass.editor.problem.goals');
        expect(battlePassTasksProblem([{ ...task, levels: [{ goal: 1_000_001, points: 10 }] }])?.key).toBe('battlepass.editor.problem.max');
        expect(battlePassTasksProblem([{ ...task, levels: [{ goal: 5, points: 1_000_001 }] }])?.key).toBe('battlepass.editor.problem.max');
        expect(
            battlePassTasksProblem([
                {
                    ...task,
                    levels: [
                        { goal: 5, points: 10 },
                        { goal: 5, points: 20 }
                    ]
                }
            ])?.key
        ).toBe('battlepass.editor.problem.goals');
    });
});

describe('BattlePassEditorView', () => {
    beforeEach(() => sent.mockClear());
    afterEach(cleanup);

    it('asks the server for the seasons when it opens and waits for them', () => {
        const onClose = vi.fn();
        render(<BattlePassEditorView admin={null} onClose={onClose} />);

        expect(sent).toHaveBeenCalledTimes(1);
        lastSent(RequestBattlePassAdminComposer);
        expect(screen.getByText('Loading…')).toBeInTheDocument();
        expect(screen.getByText('Gestione Battle Pass')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'chiudi' }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('opens on the running season and lists the others with their state', () => {
        render(<BattlePassEditorView admin={loaded} onClose={vi.fn()} />);

        const select = screen.getByTestId('battlepass-editor-season') as HTMLSelectElement;

        expect(select.value).toBe('2');
        expect([...select.options].map((option) => option.textContent)).toEqual(['Season 1 · ended', 'Season 2 · live', 'New season']);
        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Season 2');
        expect((screen.getByLabelText('Start') as HTMLInputElement).value).toBe(battlePassDateInput(minute - 3600));

        change(select, '1');
        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Season 1');
    });

    it('saves the season with the dates as seconds', () => {
        render(<BattlePassEditorView admin={loaded} onClose={vi.fn()} />);

        change(screen.getByLabelText('Name'), '  Season due ');
        change(screen.getByLabelText('End'), battlePassDateInput(minute + 60 * DAY));
        fireEvent.click(screen.getByRole('button', { name: 'Save season' }));

        expect(lastSent(SaveBattlePassSeasonComposer).args).toEqual([
            { id: 2, name: 'Season due', description: 'Seconda', startsAt: minute - 3600, endsAt: minute + 60 * DAY }
        ]);
    });

    it('creates a season, keeps rewards and tasks shut until it exists, then moves onto it', () => {
        const { rerender } = render(<BattlePassEditorView admin={loaded} onClose={vi.fn()} />);
        const select = screen.getByTestId('battlepass-editor-season') as HTMLSelectElement;

        change(select, '0');
        expect((screen.getByRole('button', { name: 'Rewards' }) as HTMLButtonElement).disabled).toBe(true);
        expect((screen.getByRole('button', { name: 'Tasks' }) as HTMLButtonElement).disabled).toBe(true);

        sent.mockClear();
        fireEvent.click(screen.getByRole('button', { name: 'Create season' }));
        expect(sent).not.toHaveBeenCalled();
        expect(screen.getByRole('status').textContent).toBe('Give the season a name.');

        change(screen.getByLabelText('Name'), 'Estate');
        fireEvent.click(screen.getByRole('button', { name: 'Create season' }));

        const [edit] = lastSent(SaveBattlePassSeasonComposer).args as [{ id: number; name: string; startsAt: number; endsAt: number }];
        expect(edit.id).toBe(0);
        expect(edit.name).toBe('Estate');
        expect(edit.endsAt - edit.startsAt).toBe(30 * DAY);

        const created = { id: 3, name: 'Estate', description: '', startsAt: edit.startsAt, endsAt: edit.endsAt, tiers: [], tasks: [] };
        rerender(<BattlePassEditorView admin={{ result: BattlePassAdminParser.SAVED, seasons: [...seasons, created] }} onClose={vi.fn()} />);

        expect(select.value).toBe('3');
        expect(screen.getByRole('status').textContent).toBe('Changes saved.');
        expect((screen.getByRole('button', { name: 'Rewards' }) as HTMLButtonElement).disabled).toBe(false);
    });

    it('edits, adds and saves the rewards as one full list', () => {
        render(<BattlePassEditorView admin={loaded} onClose={vi.fn()} />);
        openTab('Rewards');

        const rows = () => screen.getAllByTestId('battlepass-editor-tier');

        expect(rows()).toHaveLength(2);
        expect((within(rows()[1]).getByLabelText('Track') as HTMLSelectElement).value).toBe('premium');
        expect((within(rows()[1]).getByLabelText('Currency type') as HTMLInputElement).value).toBe('5');

        change(within(rows()[0]).getByLabelText('Amount'), '250');
        fireEvent.click(screen.getByRole('button', { name: 'Add reward' }));
        expect(rows()).toHaveLength(3);

        change(within(rows()[2]).getByLabelText('Reward'), 'badge');
        expect((within(rows()[2]).getByLabelText('Amount') as HTMLInputElement).disabled).toBe(true);

        sent.mockClear();
        fireEvent.click(screen.getByRole('button', { name: 'Save rewards' }));
        expect(sent).not.toHaveBeenCalled();
        expect(screen.getByRole('status').textContent).toBe('Type the badge code or the furni name.');

        change(within(rows()[2]).getByLabelText('Badge code'), 'BP001');
        fireEvent.click(screen.getByRole('button', { name: 'Save rewards' }));

        expect(lastSent(SaveBattlePassTiersComposer).args).toEqual([
            2,
            [
                tierRow(11, 1, { amount: 250 }),
                tierRow(12, 1, { premium: true, rewardType: 'points', amount: 5, pointsType: 5 }),
                { id: 0, level: 2, premium: false, xpRequired: 400, rewardType: 'badge', amount: 100, pointsType: 0, data: 'BP001' }
            ]
        ]);

        fireEvent.click(within(rows()[0]).getByRole('button', { name: 'Delete' }));
        expect(rows()).toHaveLength(2);
    });

    it('edits the levels of a task and saves the tasks as one full list', () => {
        render(<BattlePassEditorView admin={loaded} onClose={vi.fn()} />);
        openTab('Tasks');

        const taskRow = () => screen.getByTestId('battlepass-editor-task');
        const removeButtons = () => within(taskRow()).getAllByRole('button', { name: 'Delete' }) as HTMLButtonElement[];

        expect((within(taskRow()).getByLabelText('Title') as HTMLInputElement).value).toBe('Giramondo');
        expect(within(taskRow()).getAllByLabelText('Goal')).toHaveLength(2);

        fireEvent.click(within(taskRow()).getByRole('button', { name: 'Add level' }));
        expect((within(taskRow()).getAllByLabelText('Goal')[2] as HTMLInputElement).value).toBe('40');
        change(within(taskRow()).getAllByLabelText('XP')[2], '250');
        change(within(taskRow()).getByLabelText('Task type'), 'chat');

        fireEvent.click(screen.getByRole('button', { name: 'Save tasks' }));

        expect(lastSent(SaveBattlePassTasksComposer).args).toEqual([
            2,
            [
                {
                    id: 21,
                    type: 'chat',
                    title: 'Giramondo',
                    description: 'Entra in stanze diverse.',
                    levels: [
                        { goal: 5, points: 50 },
                        { goal: 20, points: 100 },
                        { goal: 40, points: 250 }
                    ]
                }
            ]
        ]);

        // The task's own button comes first, then one per level: the last level cannot go.
        fireEvent.click(removeButtons()[3]);
        fireEvent.click(removeButtons()[2]);
        expect(within(taskRow()).getAllByLabelText('Goal')).toHaveLength(1);
        expect(removeButtons()[1].disabled).toBe(true);

        fireEvent.click(screen.getByRole('button', { name: 'Add task' }));
        expect(screen.getAllByTestId('battlepass-editor-task')).toHaveLength(2);

        sent.mockClear();
        fireEvent.click(screen.getByRole('button', { name: 'Save tasks' }));
        expect(sent).not.toHaveBeenCalled();
        expect(screen.getByRole('status').textContent).toBe('Every task needs a title.');
    });

    it('offers every task type the server counts and names the goal after what the type measures', () => {
        render(<BattlePassEditorView admin={loaded} onClose={vi.fn()} />);
        openTab('Tasks');

        const row = screen.getByTestId('battlepass-editor-task');
        const select = within(row).getByLabelText('Task type') as HTMLSelectElement;

        // Same names as BattlePassTask.TYPES in the plugin, which refuses any other.
        expect([...select.options].map((option) => option.value).sort()).toEqual([
            'achievement',
            'add_friend',
            'chat',
            'dance',
            'login_days',
            'online_time',
            'photo',
            'purchase',
            'respect',
            'trade',
            'visit_rooms',
            'vote_room',
            'wave'
        ]);
        // The players' task list keeps its own table of types: one added to a single list would show without its tip.
        expect([...battlePassTaskKinds].sort()).toEqual([...select.options].map((option) => option.value).sort());

        change(select, 'online_time');
        expect(within(row).getAllByLabelText('Minutes')).toHaveLength(2);
        change(select, 'login_days');
        expect(within(row).getAllByLabelText('Days')).toHaveLength(2);
        expect(within(row).queryByLabelText('Goal')).toBeNull();
    });

    it('keeps what was typed when the server rejects the save', () => {
        const { rerender } = render(<BattlePassEditorView admin={loaded} onClose={vi.fn()} />);

        change(screen.getByLabelText('Name'), 'Bozza');
        fireEvent.click(screen.getByRole('button', { name: 'Save season' }));
        rerender(<BattlePassEditorView admin={{ result: BattlePassAdminParser.REJECTED, seasons }} onClose={vi.fn()} />);

        expect(screen.getByRole('status').className).toContain('ui-alert--error');
        expect(screen.getByRole('status').textContent).toContain('The server refused to save');
        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Bozza');
    });

    it('reloads only the saved tab, so the edits of the others are not lost', () => {
        const { rerender } = render(<BattlePassEditorView admin={loaded} onClose={vi.fn()} />);

        change(screen.getByLabelText('Name'), 'Bozza');
        openTab('Rewards');
        fireEvent.click(within(screen.getAllByTestId('battlepass-editor-tier')[1]).getByRole('button', { name: 'Delete' }));
        fireEvent.click(screen.getByRole('button', { name: 'Save rewards' }));

        const saved = seasons.map((season) => (season.id === 2 ? { ...season, tiers: [tierRow(11, 1, { amount: 999 })] } : season));
        rerender(<BattlePassEditorView admin={{ result: BattlePassAdminParser.SAVED, seasons: saved }} onClose={vi.fn()} />);

        expect(screen.getByRole('status').className).toContain('ui-alert--success');
        expect((within(screen.getByTestId('battlepass-editor-tier')).getByLabelText('Amount') as HTMLInputElement).value).toBe('999');

        openTab('Season');
        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Bozza');
    });
    it('brings the amount of a furni reward back under its own cap and names the cap', () => {
        render(<BattlePassEditorView admin={loaded} onClose={vi.fn()} />);
        openTab('Rewards');

        const row = screen.getAllByTestId('battlepass-editor-tier')[0];
        const amount = within(row).getByLabelText('Amount') as HTMLInputElement;

        expect(amount.max).toBe('1000000');

        change(within(row).getByLabelText('Reward'), 'furni');
        expect(amount.value).toBe('50');
        expect(amount.max).toBe('50');

        change(within(row).getByLabelText('Furni name'), 'throne');
        change(amount, '51');
        sent.mockClear();
        fireEvent.click(screen.getByRole('button', { name: 'Save rewards' }));

        expect(sent).not.toHaveBeenCalled();
        expect(screen.getByRole('status').textContent).toBe('A furni reward can give at most 50 copies.');
    });
});
