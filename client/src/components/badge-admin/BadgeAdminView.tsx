import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { ChangeEvent, CSSProperties, FC, FormEvent, useEffect, useRef, useState } from 'react';
import {
    BADGE_ADMIN_MAX_CODE_LENGTH,
    BADGE_ADMIN_PERMISSION,
    BADGE_ADMIN_RARITIES,
    BadgeAdminEntry,
    BadgeAdminError,
    BadgeAdminFilter,
    BadgeAdminPage,
    BadgeRarityKey,
    badgeCodeFromFileName,
    CopyToClipboard,
    CUSTOM_BADGE_HEIGHT,
    CUSTOM_BADGE_WIDTH,
    fetchBadgeAdminPage,
    isValidBadgeCode,
    localizeWithFallback,
    readBadgeImage,
    setBadgeRarity,
    uploadBadge
} from '../../api';
import { BADGE_RARITY_COLORS, LayoutBadgeImageView, NitroCardContentView, NitroCardHeaderView, NitroCardView } from '../../common';
import { useHasPermission } from '../../hooks';

type AdminTab = 'list' | 'upload';

interface TextRow {
    key: string;
    fallback: string;
    parameters?: string[];
    replacements?: string[];
}

interface Notice {
    kind: 'success' | 'error';
    text: string;
}

interface PageRequest {
    query: string;
    filter: BadgeAdminFilter;
    page: number;
    version: number;
}

// Same cut as BadgeAdmin in the plugin, which echoes the query it searched.
const MAX_QUERY_LENGTH = 64;

const TABS: ({ id: AdminTab } & TextRow)[] = [
    { id: 'list', key: 'badgeadmin.tab.list', fallback: 'List' },
    { id: 'upload', key: 'badgeadmin.tab.upload', fallback: 'Upload new' }
];

const FILTERS: ({ id: BadgeAdminFilter } & TextRow)[] = [
    { id: '', key: 'badgeadmin.filter.all', fallback: 'All' },
    { id: 'manual', key: 'badgeadmin.filter.manual', fallback: 'Manual rarity' },
    { id: 'owned', key: 'badgeadmin.filter.owned', fallback: 'Owned' }
];

const BADGE_SIZE_PARAMETERS = ['width', 'height'];
const BADGE_SIZE_REPLACEMENTS = [String(CUSTOM_BADGE_WIDTH), String(CUSTOM_BADGE_HEIGHT)];

const ERRORS: Record<string, TextRow> = {
    invalid_code: {
        key: 'badgeadmin.error.invalid_code',
        fallback: 'The code can only use letters, digits and underscores, up to %max% characters.',
        parameters: ['max'],
        replacements: [String(BADGE_ADMIN_MAX_CODE_LENGTH)]
    },
    code_taken: { key: 'badgeadmin.error.code_taken', fallback: 'A badge with this code already exists.' },
    not_configured: { key: 'badgeadmin.error.not_configured', fallback: 'The badge folder is missing or not writable on the server. Set it in Settings → Reconfigure hotel.' },
    write_failed: { key: 'badgeadmin.error.write_failed', fallback: 'The server could not save the file.' },
    too_large: { key: 'badgeadmin.error.too_large', fallback: 'The file is too large.' },
    invalid_image: { key: 'badgeadmin.error.invalid_image', fallback: 'The file is not a readable PNG or GIF.' },
    wrong_dimensions: {
        key: 'badgeadmin.error.wrong_dimensions',
        fallback: 'The badge can be at most %width%×%height% pixels.',
        parameters: BADGE_SIZE_PARAMETERS,
        replacements: BADGE_SIZE_REPLACEMENTS
    },
    invalid_rarity: { key: 'badgeadmin.error.invalid_rarity', fallback: 'Unknown rarity.' },
    unknown_badge: { key: 'badgeadmin.error.unknown_badge', fallback: 'This badge no longer exists.' },
    database: { key: 'badgeadmin.error.database', fallback: 'The server could not save the rarity.' }
};

const GENERIC_ERROR: TextRow = { key: 'badgeadmin.error.generic', fallback: 'That didn\'t work. Try again.' };

const RARITY_FALLBACKS: Record<BadgeRarityKey, string> = {
    common: 'Common',
    rare: 'Rare',
    epic: 'Epic',
    legendary: 'Legendary',
    mythical: 'Mythic',
    unique: 'Unique'
};

const t = localizeWithFallback;

const rowText = (row: TextRow) => localizeWithFallback(row.key, row.fallback, row.parameters, row.replacements);

const errorText = (error: unknown) => rowText(ERRORS[(error as BadgeAdminError)?.code] ?? GENERIC_ERROR);

const rarityName = (rarity: string) => localizeWithFallback(`badge.rarity.${rarity}`, RARITY_FALLBACKS[rarity as BadgeRarityKey] ?? rarity);

const rarityStyle = (rarity: string, isManual: boolean): CSSProperties => {
    const colors = BADGE_RARITY_COLORS[rarity];

    if (!colors) return {};

    return { background: colors.pillBackground, borderColor: isManual ? colors.pillText : colors.pillBorder, color: colors.pillText };
};

export const BadgeAdminView: FC<{}> = () => {
    const canManage = useHasPermission(BADGE_ADMIN_PERMISSION);
    const [isVisible, setIsVisible] = useState(false);
    const [tab, setTab] = useState<AdminTab>('list');
    const [search, setSearch] = useState('');
    const [request, setRequest] = useState<PageRequest>({ query: '', filter: '', page: 0, version: 0 });
    const [page, setPage] = useState<BadgeAdminPage | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    const [selectedCode, setSelectedCode] = useState('');
    const [savingCode, setSavingCode] = useState('');
    const [copiedCode, setCopiedCode] = useState('');
    const [notice, setNotice] = useState<Notice | null>(null);
    const [draft, setDraft] = useState<{ png: Uint8Array; preview: string } | null>(null);
    const [uploadCode, setUploadCode] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);

    const isOpen = isVisible && canManage;

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                switch (url.split('/')[1]) {
                    case 'show':
                        setIsVisible(true);
                        return;
                    case 'hide':
                        setIsVisible(false);
                        return;
                    case 'toggle':
                        setIsVisible((value) => !value);
                        return;
                }
            },
            eventUrlPrefix: 'badge-admin/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        let cancelled = false;

        setIsLoading(true);
        setLoadFailed(false);

        fetchBadgeAdminPage(request.query, request.filter, request.page)
            .then((data) => {
                if (cancelled) return;

                setPage(data);
                setIsLoading(false);
            })
            .catch(() => {
                if (cancelled) return;

                setLoadFailed(true);
                setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [isOpen, request]);

    if (!isOpen) return null;

    const selected = page?.entries.find((entry) => entry.badgeCode === selectedCode) ?? null;
    const uploadCodeValid = isValidBadgeCode(uploadCode);

    const reload = (change: Partial<PageRequest>) => setRequest((current) => ({ ...current, ...change, version: current.version + 1 }));

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        reload({ query: search.trim(), page: 0 });
    };

    const applyRarity = (entry: BadgeAdminEntry, rarity: BadgeRarityKey | '') => {
        if (savingCode || entry.manualRarity === rarity) return;

        setSavingCode(entry.badgeCode);
        setNotice(null);

        setBadgeRarity(entry.badgeCode, rarity)
            .then((manualRarity) => {
                setPage(
                    (current) =>
                        current && {
                            ...current,
                            entries: current.entries.map((row) => (row.badgeCode === entry.badgeCode ? { ...row, manualRarity } : row))
                        }
                );
                setNotice({ kind: 'success', text: t('badgeadmin.rarity.saved', 'Rarity of %code% updated.', ['code'], [entry.badgeCode]) });
            })
            .catch((error) => setNotice({ kind: 'error', text: errorText(error) }))
            .finally(() => setSavingCode(''));
    };

    const pickFile = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        event.target.value = '';

        if (!file) return;

        setNotice(null);

        readBadgeImage(file)
            .then((image) => {
                setDraft(image);
                setUploadCode(badgeCodeFromFileName(file.name));
            })
            .catch((error) => {
                setDraft(null);
                setNotice({ kind: 'error', text: errorText(error) });
            });
    };

    const submitUpload = () => {
        if (!draft || !uploadCodeValid || isUploading) return;

        setIsUploading(true);
        setNotice(null);

        uploadBadge(uploadCode, draft.png)
            .then((code) => {
                setDraft(null);
                setUploadCode('');
                setSearch(code);
                setSelectedCode(code);
                setTab('list');
                reload({ query: code, filter: '', page: 0 });
                setNotice({ kind: 'success', text: t('badgeadmin.upload.done', 'Badge %code% uploaded.', ['code'], [code]) });
            })
            .catch((error) => setNotice({ kind: 'error', text: errorText(error) }))
            .finally(() => setIsUploading(false));
    };

    return (
        <NitroCardView className="badge-admin-window ui-flat min-w-0" theme="primary-slim" uniqueKey="badge-admin">
            <NitroCardHeaderView headerText={t('badgeadmin.title', 'Badge manager')} onCloseClick={() => setIsVisible(false)} />
            <NitroCardContentView>
                <div className="ui-pill-row">
                    {TABS.map((row) => (
                        <button
                            key={row.id}
                            type="button"
                            className={`ui-pill ui-pill--sm${tab === row.id ? ' is-active' : ''}`}
                            aria-pressed={tab === row.id}
                            onClick={() => setTab(row.id)}
                        >
                            {rowText(row)}
                        </button>
                    ))}
                </div>
                {notice && (
                    <div className={`ui-alert ui-alert--${notice.kind}`} role="status">
                        {notice.text}
                    </div>
                )}
                {loadFailed && (
                    <div className="ui-alert ui-alert--error badge-admin__load-error" role="status">
                        {t('badgeadmin.load_error', 'The badge list is not available.')}
                        <button type="button" className="ui-pill ui-pill--sm" onClick={() => reload({})}>
                            {t('badgeadmin.retry', 'Try again')}
                        </button>
                    </div>
                )}
                {!page && isLoading && <p className="ui-note">{t('badgeadmin.loading', 'Loading…')}</p>}
                {tab === 'list' && (
                    <>
                        <form className="ui-inline" onSubmit={submitSearch}>
                            <input
                                className="ui-input ui-inline__grow"
                                type="search"
                                value={search}
                                maxLength={MAX_QUERY_LENGTH}
                                placeholder={t('badgeadmin.search', 'Search by code')}
                                aria-label={t('badgeadmin.search', 'Search by code')}
                                onChange={(event) => setSearch(event.target.value)}
                            />
                            <button type="submit" className="ui-pill ui-pill--sm ui-pill--accent">
                                {t('badgeadmin.search.submit', 'Search')}
                            </button>
                        </form>
                        <div className="ui-pill-row">
                            {FILTERS.map((row) => (
                                <button
                                    key={row.id}
                                    type="button"
                                    className={`ui-pill ui-pill--sm${request.filter === row.id ? ' is-active' : ''}`}
                                    aria-pressed={request.filter === row.id}
                                    onClick={() => reload({ filter: row.id, page: 0 })}
                                >
                                    {rowText(row)}
                                </button>
                            ))}
                        </div>
                        {page && (
                            <>
                                <div className="badge-admin__body">
                                    <div className="badge-admin__grid has-classic-scrollbar">
                                        {page.entries.map((entry) => {
                                            const rarity = entry.manualRarity || entry.autoRarity;

                                            return (
                                                <button
                                                    key={entry.badgeCode}
                                                    type="button"
                                                    className={`badge-admin__tile${entry.badgeCode === selectedCode ? ' is-active' : ''}`}
                                                    title={entry.badgeCode}
                                                    aria-pressed={entry.badgeCode === selectedCode}
                                                    onClick={() => setSelectedCode(entry.badgeCode)}
                                                >
                                                    <LayoutBadgeImageView badgeCode={entry.badgeCode} />
                                                    <span className="badge-admin__code">{entry.badgeCode}</span>
                                                    {rarity && (
                                                        <span className="badge-admin__rarity" style={rarityStyle(rarity, !!entry.manualRarity)}>
                                                            {rarityName(rarity)}
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                        {!page.entries.length && <p className="ui-note">{t('badgeadmin.empty', 'No badges found.')}</p>}
                                    </div>
                                    <div className="ui-pane badge-admin__detail">
                                        {!selected && (
                                            <p className="ui-note">
                                                {t('badgeadmin.select_hint', 'Select a badge to see its code and give it a rarity.')}
                                            </p>
                                        )}
                                        {selected && (
                                            <>
                                                <div className="ui-preview">
                                                    <LayoutBadgeImageView badgeCode={selected.badgeCode} />
                                                </div>
                                                <div className="ui-field">
                                                    <span className="ui-field__label">{t('badgeadmin.code', 'Code')}</span>
                                                    <code className="badge-admin__code-value" data-testid="badge-admin-code">
                                                        {selected.badgeCode}
                                                    </code>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="ui-pill ui-pill--sm"
                                                    onClick={() => CopyToClipboard(selected.badgeCode).then((done) => setCopiedCode(done ? selected.badgeCode : ''))}
                                                >
                                                    {copiedCode === selected.badgeCode
                                                        ? t('badgeadmin.copied', 'Code copied')
                                                        : t('badgeadmin.copy', 'Copy code')}
                                                </button>
                                                <p className="ui-note">
                                                    {t('badgeadmin.owners', 'Owners: %count%', ['count'], [String(selected.ownerCount)])}
                                                </p>
                                                <p className="ui-note">
                                                    {selected.autoRarity
                                                        ? t('badgeadmin.auto_rarity', 'Automatic rarity: %rarity%', ['rarity'], [rarityName(selected.autoRarity)])
                                                        : t('badgeadmin.auto_rarity.none', 'Automatic rarity: none, nobody owns this badge.')}
                                                </p>
                                                <div className="ui-field">
                                                    <span className="ui-field__label">{t('badgeadmin.rarity', 'Rarity')}</span>
                                                    <div className="ui-pill-row" role="group" aria-label={t('badgeadmin.rarity', 'Rarity')}>
                                                        <button
                                                            type="button"
                                                            className={`ui-pill ui-pill--sm${selected.manualRarity ? '' : ' is-active'}`}
                                                            aria-pressed={!selected.manualRarity}
                                                            disabled={!!savingCode}
                                                            onClick={() => applyRarity(selected, '')}
                                                        >
                                                            {t('badgeadmin.rarity.auto', 'Automatic')}
                                                        </button>
                                                        {BADGE_ADMIN_RARITIES.map((rarity) => (
                                                            <button
                                                                key={rarity}
                                                                type="button"
                                                                className={`ui-pill ui-pill--sm${selected.manualRarity === rarity ? ' is-active' : ''}`}
                                                                aria-pressed={selected.manualRarity === rarity}
                                                                disabled={!!savingCode}
                                                                onClick={() => applyRarity(selected, rarity)}
                                                            >
                                                                <i className="badge-admin__dot" style={{ background: BADGE_RARITY_COLORS[rarity].pillText }} />
                                                                {rarityName(rarity)}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="ui-inline ui-inline--between">
                                    <button
                                        type="button"
                                        className="ui-pill ui-pill--sm"
                                        disabled={isLoading || page.page <= 0}
                                        onClick={() => reload({ page: page.page - 1 })}
                                    >
                                        {t('badgeadmin.previous', 'Back')}
                                    </button>
                                    <span className="ui-note">
                                        {t('badgeadmin.page', 'Page %page% of %pages% · %total% badges', ['page', 'pages', 'total'], [
                                            String(page.page + 1),
                                            String(page.pages),
                                            String(page.total)
                                        ])}
                                    </span>
                                    <button
                                        type="button"
                                        className="ui-pill ui-pill--sm"
                                        disabled={isLoading || page.page >= page.pages - 1}
                                        onClick={() => reload({ page: page.page + 1 })}
                                    >
                                        {t('badgeadmin.next', 'Next')}
                                    </button>
                                </div>
                            </>
                        )}
                    </>
                )}
                {tab === 'upload' && page && !page.uploadEnabled && (
                    <div className="ui-alert ui-alert--warning">
                        {t('badgeadmin.upload.disabled', 'Uploads are unavailable: the badge folder is missing or not writable on the server. Set it in Settings → Reconfigure hotel.')}
                    </div>
                )}
                {tab === 'upload' && page?.uploadEnabled && (
                    <div className="ui-pane">
                        <p className="ui-note">
                            {t(
                                'badgeadmin.upload.hint',
                                'PNG or GIF up to %width%×%height% pixels; an animated GIF is saved as a still. The code identifies the badge and can\'t be changed later.',
                                BADGE_SIZE_PARAMETERS,
                                BADGE_SIZE_REPLACEMENTS
                            )}
                        </p>
                        <div className="ui-inline">
                            <div className="ui-preview badge-admin__upload-preview">{draft && <img src={draft.preview} alt="" />}</div>
                            <button type="button" className="ui-pill ui-pill--sm" onClick={() => fileInput.current?.click()}>
                                {t('badgeadmin.upload.file', 'Choose image')}
                            </button>
                            <input ref={fileInput} type="file" accept="image/png,image/gif" hidden data-testid="badge-admin-file" onChange={pickFile} />
                        </div>
                        <label className="ui-field">
                            <span className="ui-field__label">{t('badgeadmin.upload.code', 'Badge code')}</span>
                            <input
                                className="ui-input"
                                type="text"
                                value={uploadCode}
                                maxLength={BADGE_ADMIN_MAX_CODE_LENGTH}
                                spellCheck={false}
                                onChange={(event) => setUploadCode(event.target.value)}
                            />
                            {uploadCode && !uploadCodeValid && <span className="ui-field__hint">{rowText(ERRORS.invalid_code)}</span>}
                        </label>
                        <button type="button" className="ui-pill ui-pill--accent" disabled={!draft || !uploadCodeValid || isUploading} onClick={submitUpload}>
                            {t('badgeadmin.upload.submit', 'Upload')}
                        </button>
                    </div>
                )}
            </NitroCardContentView>
        </NitroCardView>
    );
};
