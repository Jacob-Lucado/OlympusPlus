import { GetSoundManager, ISoundboardCatalogSound } from '@volt/renderer';
import { DragEvent, FC, useEffect, useMemo, useState } from 'react';
import { FaArrowDown, FaArrowUp, FaPen, FaPlay } from 'react-icons/fa';
import { LocalizeText } from '../../../../api';
import { useSoundboardCatalog, useSoundboardManifest } from '../../../../hooks';
import {
    filterCatalogSounds,
    reorderCatalog,
    SoundboardCatalogDraft,
    SoundboardCatalogFilter,
    validateCatalogDraft
} from '../../../../hooks/soundboard/soundboardCatalogState';
import { resolveSoundboardSoundUrl } from '../../../../hooks/soundboard/soundboardUrl';

const EMPTY_DRAFT: SoundboardCatalogDraft = { id: 0, name: '', classname: '', url: '', minRank: 1, enabled: true };
const RESULT_KEYS = [
    'success',
    'forbidden',
    'invalid_name',
    'invalid_url',
    'invalid_rank',
    'invalid_order',
    'not_found',
    'persistence_failure',
    'catalog_full'
];

export const HousekeepingSoundboardTab: FC = () => {
    const { sounds, lastResult, pendingOperation, request, upsert, reorder } = useSoundboardCatalog();
    const { manifest, classnames: knownClassnames } = useSoundboardManifest();
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<SoundboardCatalogFilter>('all');
    const [draft, setDraft] = useState<SoundboardCatalogDraft>(EMPTY_DRAFT);
    const [orderedIds, setOrderedIds] = useState<number[]>([]);
    const [draggedId, setDraggedId] = useState<number | null>(null);
    const [previewFailed, setPreviewFailed] = useState(false);

    useEffect(() => request(), [request]);
    useEffect(() => setOrderedIds(sounds.map((sound) => sound.id)), [sounds]);
    useEffect(() => {
        if (lastResult?.operation !== 1 || lastResult.resultCode !== 0 || lastResult.soundId <= 0) return;

        setDraft((current) => (current.id === 0 ? { ...current, id: lastResult.soundId } : current));
    }, [lastResult]);

    const orderedSounds = useMemo(
        () => orderedIds.map((id) => sounds.find((sound) => sound.id === id)).filter((sound): sound is ISoundboardCatalogSound => !!sound),
        [orderedIds, sounds]
    );
    const filteredSounds = useMemo(() => filterCatalogSounds(orderedSounds, query, filter), [orderedSounds, query, filter]);
    const validation = validateCatalogDraft(draft);
    const draftLocked = pendingOperation !== null;

    const editSound = (sound: ISoundboardCatalogSound) => {
        setDraft({
            id: sound.id,
            name: sound.name,
            classname: sound.classname ?? '',
            url: sound.url,
            minRank: sound.minRank,
            enabled: sound.enabled
        });
    };

    const preview = (candidate: SoundboardCatalogDraft) => {
        if (!validateCatalogDraft(candidate).valid) return;

        setPreviewFailed(false);
        void GetSoundManager()
            .playSoundboard(resolveSoundboardSoundUrl({ classname: candidate.classname?.trim() ?? '', url: candidate.url?.trim() ?? '' }, manifest))
            .then((played) => setPreviewFailed(!played));
    };

    const moveByOffset = (id: number, offset: number) => {
        setOrderedIds((current) => {
            const source = [...new Set(current)];
            const index = source.indexOf(id);
            const target = index + offset;
            if (index < 0 || target < 0 || target >= source.length) return source;

            [source[index], source[target]] = [source[target], source[index]];
            return source;
        });
    };

    const dropOn = (event: DragEvent, targetId: number) => {
        event.preventDefault();
        if (draggedId !== null) setOrderedIds((current) => reorderCatalog(current, draggedId, targetId));
        setDraggedId(null);
    };

    // Problems show once the form has something in it, not on an empty new sound.
    const showProblems = !validation.valid && (draft.id > 0 || draft.name.trim() !== '' || draft.url.trim() !== '' || (draft.classname ?? '').trim() !== '');
    const resultKey = lastResult ? (RESULT_KEYS[lastResult.resultCode] ?? 'persistence_failure') : null;

    return (
        <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-[1fr_auto] gap-2">
                <input
                    type="search"
                    aria-label={LocalizeText('housekeeping.soundboard.search')}
                    placeholder={LocalizeText('housekeeping.soundboard.search')}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
                <select
                    aria-label={LocalizeText('housekeeping.soundboard.filter')}
                    value={filter}
                    onChange={(event) => setFilter(event.target.value as SoundboardCatalogFilter)}
                >
                    <option value="all">{LocalizeText('housekeeping.soundboard.filter.all')}</option>
                    <option value="enabled">{LocalizeText('housekeeping.soundboard.filter.enabled')}</option>
                    <option value="disabled">{LocalizeText('housekeeping.soundboard.filter.disabled')}</option>
                </select>
            </div>

            {resultKey && (
                <div role="status" className={`ui-alert ${lastResult.resultCode === 0 ? 'ui-alert--success' : 'ui-alert--error'}`}>
                    {LocalizeText(`housekeeping.soundboard.result.${resultKey}`)}
                </div>
            )}

            {previewFailed && (
                <div role="alert" className="ui-alert ui-alert--error">
                    {LocalizeText('housekeeping.soundboard.preview_failed')}
                </div>
            )}

            <div className="ui-pane">
                <div className="grid grid-cols-2 gap-2">
                    <label className="ui-field">
                        <span className="ui-field__label">{LocalizeText('housekeeping.soundboard.name')}</span>
                        <input
                            aria-label={LocalizeText('housekeeping.soundboard.name')}
                            disabled={draftLocked}
                            value={draft.name}
                            onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                        />
                    </label>
                    <label className="ui-field">
                        <span className="ui-field__label">{LocalizeText('housekeeping.soundboard.classname')}</span>
                        <input
                            aria-label={LocalizeText('housekeeping.soundboard.classname')}
                            disabled={draftLocked}
                            value={draft.classname}
                            list="soundboard-classnames"
                            placeholder={knownClassnames[0] ?? ''}
                            onChange={(event) => setDraft((current) => ({ ...current, classname: event.target.value }))}
                        />
                        <datalist id="soundboard-classnames">
                            {knownClassnames.map((classname) => (
                                <option key={classname} value={classname} />
                            ))}
                        </datalist>
                    </label>
                    <label className="ui-field">
                        <span className="ui-field__label">{LocalizeText('housekeeping.soundboard.url')}</span>
                        <input
                            aria-label={LocalizeText('housekeeping.soundboard.url')}
                            disabled={draftLocked}
                            value={draft.url}
                            onChange={(event) => setDraft((current) => ({ ...current, url: event.target.value }))}
                        />
                    </label>
                    <label className="ui-field">
                        <span className="ui-field__label">{LocalizeText('housekeeping.soundboard.min_rank')}</span>
                        <input
                            type="number"
                            min={1}
                            step={1}
                            aria-label={LocalizeText('housekeeping.soundboard.min_rank')}
                            disabled={draftLocked}
                            value={draft.minRank}
                            onChange={(event) => setDraft((current) => ({ ...current, minRank: Number(event.target.value) }))}
                        />
                    </label>
                </div>
                <label className="ui-row">
                    <input
                        type="checkbox"
                        checked={draft.enabled}
                        disabled={draftLocked}
                        onChange={(event) => setDraft((current) => ({ ...current, enabled: event.target.checked }))}
                    />
                    <span>{LocalizeText('housekeeping.soundboard.enabled')}</span>
                </label>
                {showProblems && (
                    <div role="alert" className="ui-alert ui-alert--error">
                        {Object.values(validation.errors)
                            .map((error) => LocalizeText(`housekeeping.soundboard.validation.${error}`))
                            .join(' ')}
                    </div>
                )}
                <div className="ui-pill-row justify-end">
                    <button type="button" className="ui-pill ui-pill--sm" disabled={draftLocked} onClick={() => setDraft({ ...EMPTY_DRAFT })}>
                        {LocalizeText('housekeeping.soundboard.create')}
                    </button>
                    <button type="button" className="ui-pill ui-pill--sm" disabled={!validation.valid} onClick={() => preview(draft)}>
                        <FaPlay aria-hidden />
                        {LocalizeText('housekeeping.soundboard.preview')}
                    </button>
                    <button
                        type="button"
                        className="ui-pill ui-pill--sm ui-pill--accent"
                        disabled={!validation.valid || pendingOperation !== null}
                        onClick={() => upsert(draft)}
                    >
                        {LocalizeText('housekeeping.soundboard.save')}
                    </button>
                </div>
            </div>

            <div className="flex max-h-[280px] flex-col gap-1.5 overflow-y-auto pr-1">
                {filteredSounds.map((sound) => {
                    const orderIndex = orderedIds.indexOf(sound.id);

                    return (
                        <div
                            key={sound.id}
                            data-testid={`soundboard-catalog-row-${sound.id}`}
                            draggable
                            onDragStart={() => setDraggedId(sound.id)}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) => dropOn(event, sound.id)}
                            className={`ui-row${sound.enabled ? '' : ' ui-row--muted'}${draft.id === sound.id ? ' is-active' : ''}`}
                        >
                            <div className="ui-row__copy">
                                <span className="ui-row__title truncate">{sound.name}</span>
                                <span className="ui-row__desc truncate">
                                    {sound.classname || sound.url} · {LocalizeText('housekeeping.soundboard.min_rank')} {sound.minRank} ·{' '}
                                    {sound.enabled
                                        ? LocalizeText('housekeeping.soundboard.filter.enabled')
                                        : LocalizeText('housekeeping.soundboard.filter.disabled')}
                                </span>
                            </div>
                            <div className="ui-pill-row shrink-0 flex-nowrap">
                                <button
                                    type="button"
                                    className="ui-pill ui-pill--sm"
                                    aria-label={`${LocalizeText('housekeeping.soundboard.preview')} ${sound.name}`}
                                    title={LocalizeText('housekeeping.soundboard.preview')}
                                    onClick={() => preview(sound)}
                                >
                                    <FaPlay aria-hidden />
                                </button>
                                <button
                                    type="button"
                                    className="ui-pill ui-pill--sm"
                                    disabled={draftLocked}
                                    aria-label={`${LocalizeText('housekeeping.soundboard.edit')} ${sound.name}`}
                                    title={LocalizeText('housekeeping.soundboard.edit')}
                                    onClick={() => editSound(sound)}
                                >
                                    <FaPen aria-hidden />
                                </button>
                                <button
                                    type="button"
                                    className="ui-pill ui-pill--sm"
                                    disabled={orderIndex <= 0}
                                    aria-label={`${LocalizeText('housekeeping.soundboard.move_up')} ${sound.name}`}
                                    title={LocalizeText('housekeeping.soundboard.move_up')}
                                    onClick={() => moveByOffset(sound.id, -1)}
                                >
                                    <FaArrowUp aria-hidden />
                                </button>
                                <button
                                    type="button"
                                    className="ui-pill ui-pill--sm"
                                    disabled={orderIndex < 0 || orderIndex >= orderedIds.length - 1}
                                    aria-label={`${LocalizeText('housekeeping.soundboard.move_down')} ${sound.name}`}
                                    title={LocalizeText('housekeeping.soundboard.move_down')}
                                    onClick={() => moveByOffset(sound.id, 1)}
                                >
                                    <FaArrowDown aria-hidden />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <button
                type="button"
                className="ui-pill ui-pill--sm ui-pill--accent self-end"
                disabled={!orderedIds.length || pendingOperation !== null}
                onClick={() => reorder(orderedIds)}
            >
                {LocalizeText('housekeeping.soundboard.save_order')}
            </button>
        </div>
    );
};
