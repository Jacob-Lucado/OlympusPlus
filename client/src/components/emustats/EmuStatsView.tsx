import { AddLinkEventTracker, GetSessionDataManager, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { CSSProperties, FC, MouseEvent as ReactMouseEvent, ReactNode, useEffect, useMemo, useState } from 'react';
import {
    EMU_STATS_ATTENTION,
    EmuStatsMemoryPoint,
    EmuStatsRoomRow,
    EmuStatsSnapshot,
    EmuStatsUserRow,
    EmuStatsWiredRow,
    EmuStatsWiredTopRoomRow,
    fetchEmuStats,
    getCachedEmuStats,
    localizeWithFallback
} from '../../api';
import { NitroCardContentView, NitroCardHeaderView, NitroCardView } from '../../common';

const t = (key: string, fallback: string) => localizeWithFallback(key, fallback);

type EmuStatsSection = 'overview' | 'system' | 'wiredInsights' | 'users' | 'rooms' | 'wired';

const REFRESH_INTERVAL_MS = 2_500;

const statusLabel = (status: string): string =>
    status === EMU_STATS_ATTENTION ? t('emustats.stato_attenzione', 'Needs a look') : t('emustats.stato_regolare', 'Regular');

const formatDateTime = (value: number): string => {
    if (!value) return '-';

    return new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date(value));
};

const formatUptime = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);

    return `${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`;
};

const formatCpu = (value: number): string => `${value.toFixed(1)}%`;
const formatMemory = (used: number, max: number): string => `${used} MB / ${max} MB`;
const formatCompactNumber = (value: number): string => new Intl.NumberFormat().format(value);
const formatThroughput = (value: number, suffix: string): string => `${value.toFixed(1)} ${suffix}`;
const formatBoolean = (value: boolean): string => (value ? t('generic.yes', 'Yes') : t('generic.no', 'No'));

const MemoryChart: FC<{ history: EmuStatsMemoryPoint[] }> = ({ history }) => {
    const [hoveredIndex, setHoveredIndex] = useState<number>(-1);

    const chart = useMemo(() => {
        if (!history?.length) {
            return {
                linePoints: '',
                areaPoints: '',
                peak: 0,
                latest: 0,
                plotPoints: [],
                gridValues: [0, 0, 0, 0]
            };
        }

        const width = 100;
        const height = 100;
        const maxMb = Math.max(...history.map((point) => point.maxMb || 1), 1);
        const lastIndex = Math.max(history.length - 1, 1);

        const plotPoints = history.map((point, index) => {
            const x = (index / lastIndex) * width;
            const y = height - (point.usedMb / maxMb) * (height - 8) - 4;

            return {
                x,
                y,
                usedMb: point.usedMb,
                usagePercent: point.usagePercent,
                timestamp: point.timestamp
            };
        });

        const points = plotPoints.map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`);
        const latest = history[history.length - 1]?.usedMb || 0;
        const peak = Math.max(...history.map((point) => point.usedMb), 0);
        const gridValues = [1, 0.75, 0.5, 0.25].map((value) => Math.round(maxMb * value));

        return {
            linePoints: points.join(' '),
            areaPoints: `0,100 ${points.join(' ')} 100,100`,
            peak,
            latest,
            plotPoints,
            gridValues
        };
    }, [history]);

    const hoveredPoint = hoveredIndex >= 0 ? chart.plotPoints[hoveredIndex] : null;

    const onMouseMove = (event: ReactMouseEvent<SVGSVGElement>) => {
        if (!chart.plotPoints.length) return;

        const bounds = event.currentTarget.getBoundingClientRect();
        const relativeX = Math.min(Math.max(event.clientX - bounds.left, 0), bounds.width);
        const ratio = bounds.width > 0 ? relativeX / bounds.width : 0;
        const nextIndex = Math.min(chart.plotPoints.length - 1, Math.max(0, Math.round(ratio * (chart.plotPoints.length - 1))));

        setHoveredIndex(nextIndex);
    };

    return (
        <div className="nitro-emustats__chart-card">
            <div className="nitro-emustats__section-header">
                <div>
                    <h3>{t('emustats.memoria_in_tempo_reale', 'Live memory')}</h3>
                    <p>{t('emustats.storico_recente_del_processo_dell', "Recent history of the emulator process.")}</p>
                </div>
                <div className="nitro-emustats__chart-meta">
                    <span>{localizeWithFallback('emustats.picco_mb', 'Picco %peak% MB', ['peak'], [String(chart.peak)])}</span>
                    <strong>{chart.latest} MB</strong>
                </div>
            </div>
            <div className="nitro-emustats__chart-shell">
                <div className="nitro-emustats__chart-axis">
                    {chart.gridValues.map((value, index) => (
                        <span key={`${value}-${index}`}>{value} MB</span>
                    ))}
                    <span>0 MB</span>
                </div>
                <div className="nitro-emustats__chart-canvas">
                    <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="nitro-emustats__chart"
                        onMouseLeave={() => setHoveredIndex(-1)}
                        onMouseMove={onMouseMove}
                    >
                        <defs>
                            <linearGradient id="emuStatsArea" x1="0" x2="0" y1="0" y2="1">
                                <stop offset="0%" stopColor="rgba(99,102,241,0.45)" />
                                <stop offset="100%" stopColor="rgba(99,102,241,0.02)" />
                            </linearGradient>
                        </defs>
                        <line x1="0" y1="20" x2="100" y2="20" className="nitro-emustats__chart-grid" />
                        <line x1="0" y1="40" x2="100" y2="40" className="nitro-emustats__chart-grid" />
                        <line x1="0" y1="60" x2="100" y2="60" className="nitro-emustats__chart-grid" />
                        <line x1="0" y1="80" x2="100" y2="80" className="nitro-emustats__chart-grid" />
                        {!!chart.areaPoints.length && <polygon points={chart.areaPoints} fill="url(#emuStatsArea)" />}
                        {!!chart.linePoints.length && <polyline points={chart.linePoints} className="nitro-emustats__chart-line" />}
                        {hoveredPoint && (
                            <>
                                <line x1={hoveredPoint.x} y1="0" x2={hoveredPoint.x} y2="100" className="nitro-emustats__chart-hover-line" />
                                <circle cx={hoveredPoint.x} cy={hoveredPoint.y} r="1.8" className="nitro-emustats__chart-hover-point" />
                            </>
                        )}
                    </svg>
                    {hoveredPoint && (
                        <div
                            className="nitro-emustats__chart-tooltip"
                            style={{
                                left: `${Math.min(88, Math.max(6, hoveredPoint.x))}%`,
                                top: `${Math.min(72, Math.max(6, hoveredPoint.y - 10))}%`
                            }}
                        >
                            <strong>{hoveredPoint.usedMb} MB</strong>
                            <span>{hoveredPoint.usagePercent.toFixed(1)}%</span>
                            <small>{formatDateTime(hoveredPoint.timestamp)}</small>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const StatsTable = <TRow extends object>({
    columns,
    rows,
    rowKey
}: {
    columns: { key: keyof TRow; label: string; className?: string; render?: (row: TRow) => ReactNode }[];
    rows: TRow[];
    rowKey: (row: TRow, index: number) => string;
}) => {
    return (
        <div className="nitro-emustats__table-shell">
            <table className="nitro-emustats__table">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={String(column.key)} className={column.className}>
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 && (
                        <tr>
                            <td colSpan={columns.length} className="nitro-emustats__table-empty">
                                {t('emustats.nessun_dato_al_momento', 'No data right now.')}
                            </td>
                        </tr>
                    )}
                    {rows.map((row, index) => (
                        <tr key={rowKey(row, index)}>
                            {columns.map((column) => (
                                <td key={String(column.key)} className={column.className}>
                                    {column.render ? column.render(row) : (row[column.key] as ReactNode)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const DetailPanel: FC<{ title: string; description?: string; children: ReactNode }> = ({ title, description = '', children }) => {
    return (
        <div className="nitro-emustats__detail-panel">
            <div className="nitro-emustats__detail-panel-header">
                <h3>{title}</h3>
                {!!description.length && <p>{description}</p>}
            </div>
            {children}
        </div>
    );
};

const KeyValueGrid: FC<{ items: { label: string; value: string; tone?: 'default' | 'good' | 'warn' }[] }> = ({ items }) => {
    return (
        <div className="nitro-emustats__kv-grid">
            {items.map((item) => (
                <div key={item.label} className="nitro-emustats__kv-item">
                    <span>{item.label}</span>
                    <strong data-tone={item.tone || 'default'}>{item.value}</strong>
                </div>
            ))}
        </div>
    );
};

const SystemSection: FC<{ snapshot: EmuStatsSnapshot }> = ({ snapshot }) => {
    const { databasePool, garbageCollector, scheduler } = snapshot;

    return (
        <div className="nitro-emustats__detail-layout">
            <DetailPanel title={t('emustats.pool_database', 'Pool database')} description={t('emustats.pressione_attuale_del_pool_hikari', 'Current database pool load and free connections.')}>
                <KeyValueGrid
                    items={[
                        { label: t('emustats.attive', 'Active'), value: formatCompactNumber(databasePool.activeConnections) },
                        { label: t('emustats.inattive', 'Inactive'), value: formatCompactNumber(databasePool.idleConnections) },
                        { label: t('emustats.totali', 'Totals'), value: formatCompactNumber(databasePool.totalConnections) },
                        { label: t('emustats.massimo', 'Maximum'), value: formatCompactNumber(databasePool.maxConnections) },
                        {
                            label: t('emustats.thread_in_attesa', 'Thread in attesa'),
                            value: formatCompactNumber(databasePool.waitingThreads),
                            tone: databasePool.waitingThreads > 0 ? 'warn' : 'good'
                        }
                    ]}
                />
            </DetailPanel>
            <DetailPanel title={t('emustats.scheduler', 'Scheduler')} description={t('emustats.carico_dell_executor_per_attivita', "Load on the executor for delayed tasks and internal services.")}>
                <KeyValueGrid
                    items={[
                        { label: t('emustats.attivita_in_coda', 'Tasks waiting'), value: formatCompactNumber(scheduler.queuedTasks), tone: scheduler.queuedTasks > 0 ? 'warn' : 'good' },
                        { label: t('emustats.thread_attivi', 'Active threads'), value: formatCompactNumber(scheduler.activeThreads) },
                        { label: t('emustats.dimensione_pool', 'Pool size'), value: formatCompactNumber(scheduler.poolSize) },
                        { label: t('emustats.attivita_completate', 'Tasks done'), value: formatCompactNumber(scheduler.completedTasks) },
                        { label: t('emustats.in_esecuzione', 'Running'), value: formatBoolean(scheduler.running), tone: scheduler.running ? 'good' : 'warn' }
                    ]}
                />
            </DetailPanel>
            <DetailPanel title={t('emustats.garbage_collection', 'Garbage collection')} description={t('emustats.attivita_di_raccolta_della_jvm', "Garbage collection activity since the emulator started.")}>
                <KeyValueGrid
                    items={[
                        { label: t('emustats.raccolte_totali', 'Total collections'), value: formatCompactNumber(garbageCollector.totalCollections) },
                        { label: t('emustats.raccolte_nel_campione', 'Collections in the sample'), value: formatCompactNumber(garbageCollector.collectionsSinceLastSample) },
                        { label: t('emustats.tempo_totale_di_pausa', 'Total pause time'), value: `${formatCompactNumber(garbageCollector.totalCollectionTimeMs)} ms` },
                        {
                            label: t('emustats.ultima_pausa_rilevata', 'Last pause'),
                            value: `${formatCompactNumber(garbageCollector.lastObservedPauseMs)} ms`,
                            tone: garbageCollector.lastObservedPauseMs > 250 ? 'warn' : 'default'
                        },
                        { label: t('emustats.campionato_alle', 'Sampled at'), value: formatDateTime(garbageCollector.sampledAtEpochMs) }
                    ]}
                />
            </DetailPanel>
        </div>
    );
};

const WiredInsightsSection: FC<{ snapshot: EmuStatsSnapshot }> = ({ snapshot }) => {
    const { overview } = snapshot;

    return (
        <div className="nitro-emustats__detail-layout">
            <DetailPanel title={t('emustats.carico_wired', 'Wired load')} description={t('emustats.sintesi_in_tempo_reale_di', 'Live summary of Wired load and busy rooms.')}>
                <KeyValueGrid
                    items={[
                        { label: t('emustats.stanze_pesanti', 'Busy rooms'), value: formatCompactNumber(overview.heavyWiredRooms), tone: overview.heavyWiredRooms > 0 ? 'warn' : 'good' },
                        {
                            label: t('emustats.stanze_sovraccariche', 'Overloaded rooms'),
                            value: formatCompactNumber(overview.overloadedWiredRooms),
                            tone: overview.overloadedWiredRooms > 0 ? 'warn' : 'good'
                        },
                        { label: t('emustats.attivita_al_secondo', 'Tasks per second'), value: formatThroughput(overview.wiredActivityPerSecond, 'ops') }
                    ]}
                />
            </DetailPanel>
            <DetailPanel title={t('emustats.stanze_wired_principali', 'Top Wired rooms')} description={t('emustats.stanze_con_l_uso_piu', "Rooms with the highest use in the current diagnostics window.")}>
                <StatsTable<EmuStatsWiredTopRoomRow>
                    columns={[
                        { key: 'roomId', label: t('emustats.stanza', 'Room'), className: 'is-xs' },
                        { key: 'name', label: t('emustats.nome', 'Name') },
                        { key: 'usagePercent', label: t('emustats.uso', 'Use'), className: 'is-xs', render: (row) => `${row.usagePercent}%` },
                        { key: 'activityPerSecond', label: 'Op/s', className: 'is-sm', render: (row) => row.activityPerSecond.toFixed(1) },
                        { key: 'heavy', label: t('emustats.pesante', 'Heavy'), className: 'is-sm', render: (row) => formatBoolean(row.heavy) }
                    ]}
                    rowKey={(row) => `wired-top-${row.roomId}`}
                    rows={snapshot.wiredTopRooms}
                />
            </DetailPanel>
        </div>
    );
};

const MetricCard: FC<{ title: string; value: string; subtitle?: string; accent?: string }> = ({ title, value, subtitle = '', accent }) => {
    return (
        <div className="nitro-emustats__metric-card" style={accent ? ({ '--emustats-accent': accent } as CSSProperties) : undefined}>
            <span>{title}</span>
            <strong>{value}</strong>
            {!!subtitle.length && <small>{subtitle}</small>}
        </div>
    );
};

export const EmuStatsView: FC<{}> = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string>(null);
    const [section, setSection] = useState<EmuStatsSection>('overview');
    const [version, setVersion] = useState(0);

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            eventUrlPrefix: 'emustats/',
            linkReceived: (url) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                switch (parts[1]) {
                    case 'show':
                        setIsVisible(true);
                        return;
                    case 'hide':
                        setIsVisible(false);
                        return;
                    case 'toggle':
                        setIsVisible((value) => !value);
                        return;
                    case 'refresh':
                        setVersion((value) => value + 1);
                        return;
                }
            }
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => {
        if (!isVisible) return;

        let cancelled = false;

        const load = async (force = false) => {
            try {
                setIsLoading(true);
                const payload = await fetchEmuStats(force);

                if (cancelled) return;

                if (payload) setError(null);
            } catch (err) {
                if (cancelled) return;

                setError(String((err as Error)?.message || err));
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        void load(version > 0);

        const interval = window.setInterval(() => void load(true), REFRESH_INTERVAL_MS);

        return () => {
            cancelled = true;
            window.clearInterval(interval);
        };
    }, [isVisible, version]);

    const snapshot = getCachedEmuStats();
    const overview = snapshot?.overview;
    const session = GetSessionDataManager();

    const navItems: { key: EmuStatsSection; label: string; count?: number }[] = [
        { key: 'overview', label: t('emustats.panoramica', 'Overview') },
        { key: 'system', label: t('emustats.stato_sistema', 'System status') },
        { key: 'wiredInsights', label: t('emustats.analisi_wired', 'Wired analysis'), count: snapshot?.wiredTopRooms?.length || 0 },
        { key: 'wired', label: t('emustats.diagnostica_wired', 'Wired diagnostics'), count: snapshot?.wired?.length || 0 },
        { key: 'users', label: t('emustats.utenti_online', 'Users online'), count: snapshot?.users?.length || 0 },
        { key: 'rooms', label: t('emustats.stanze_attive', 'Active rooms'), count: snapshot?.rooms?.length || 0 }
    ];

    const content = useMemo(() => {
        if (!snapshot || !overview) return null;

        switch (section) {
            case 'system':
                return <SystemSection snapshot={snapshot} />;
            case 'wiredInsights':
                return <WiredInsightsSection snapshot={snapshot} />;
            case 'users':
                return (
                    <StatsTable<EmuStatsUserRow>
                        columns={[
                            { key: 'id', label: 'ID', className: 'is-xs' },
                            { key: 'username', label: t('emustats.nome_utente', 'Username') },
                            { key: 'rank', label: t('emustats.rango', 'Rank') },
                            { key: 'credits', label: t('emustats.crediti', 'Credits'), className: 'is-sm' },
                            { key: 'roomId', label: t('emustats.id_stanza', 'Room ID'), className: 'is-sm' }
                        ]}
                        rowKey={(row) => `user-${row.id}`}
                        rows={snapshot.users}
                    />
                );
            case 'rooms':
                return (
                    <StatsTable<EmuStatsRoomRow>
                        columns={[
                            { key: 'roomId', label: t('emustats.stanza', 'Room'), className: 'is-xs' },
                            { key: 'name', label: t('emustats.nome', 'Name') },
                            { key: 'players', label: t('emustats.giocatori', 'Players'), className: 'is-xs' },
                            { key: 'items', label: t('emustats.oggetti', 'Items'), className: 'is-xs' }
                        ]}
                        rowKey={(row) => `room-${row.roomId}`}
                        rows={snapshot.rooms}
                    />
                );
            case 'wired':
                return (
                    <StatsTable<EmuStatsWiredRow>
                        columns={[
                            { key: 'roomId', label: t('emustats.stanza', 'Room'), className: 'is-xs' },
                            { key: 'usagePercent', label: t('emustats.uso', 'Use'), className: 'is-xs', render: (row) => `${row.usagePercent}%` },
                            { key: 'overloaded', label: t('emustats.sovraccarica', 'Overloaded'), className: 'is-sm', render: (row) => formatBoolean(row.overloaded) },
                            { key: 'heavy', label: t('emustats.pesante', 'Heavy'), className: 'is-sm', render: (row) => formatBoolean(row.heavy) }
                        ]}
                        rowKey={(row) => `wired-${row.roomId}`}
                        rows={snapshot.wired}
                    />
                );
            case 'overview':
            default:
                return (
                    <div className="nitro-emustats__overview">
                        <div className="nitro-emustats__overview-cards">
                            <MetricCard title={t('emustats.tempo_di_attivita', 'Uptime')} accent="var(--ui-primary)" value={formatUptime(overview.uptimeSeconds)} />
                            <MetricCard title={t('emustats.ultimo_aggiornamento', 'Last update')} accent="var(--ui-success)" value={formatDateTime(overview.lastRefreshEpochMs)} />
                            <MetricCard title={t('emustats.stato_gui', 'GUI status')} accent="var(--ui-accent-strong)" value={statusLabel(overview.guiStatus)} />
                            <MetricCard
                                title={t('emustats.memoria', 'Memory')}
                                value={formatMemory(overview.memoryUsedMb, overview.memoryMaxMb)}
                                subtitle={localizeWithFallback('emustats.mb_allocati', '%mb% MB allocati', ['mb'], [String(overview.memoryAllocatedMb)])}
                            />
                            <MetricCard title={t('emustats.carico_cpu', 'CPU load')} value={formatCpu(overview.cpuLoadPercent)} />
                            <MetricCard title={t('emustats.thread_di_sistema_attivi', 'Active system threads')} value={String(overview.activeOsThreads)} />
                            <MetricCard title={t('emustats.giocatori_connessi', 'Players online')} value={String(overview.connectedPlayers)} />
                            <MetricCard title={t('emustats.picco_giocatori', 'Player peak')} value={String(overview.peakPlayers)} />
                            <MetricCard title={t('emustats.stanze_caricate', 'Loaded rooms')} value={String(overview.loadedRooms)} />
                            <MetricCard
                                title={t('emustats.sessioni_ws', 'WS sessions')}
                                value={`${overview.activeWebSocketSessions} / ${overview.peakWebSocketSessions}`}
                                subtitle={t('emustats.attuali_picco', 'current / peak')}
                            />
                        </div>
                        <MemoryChart history={snapshot.memoryHistory} />
                    </div>
                );
        }
    }, [overview, section, snapshot]);

    if (!isVisible) return null;

    return (
        <NitroCardView className="nitro-emustats-window ui-flat w-[980px] h-[640px]" isResizable={false} theme="primary-slim" uniqueKey="emu-stats">
            <NitroCardHeaderView headerText={t('emustats.statistiche_emulatore', 'Emulator stats')} onCloseClick={() => setIsVisible(false)} />
            <NitroCardContentView classNames={['nitro-emustats-window__content']}>
                <div className="nitro-emustats">
                    <aside className="nitro-emustats__sidebar">
                        <div className="nitro-emustats__sidebar-brand">
                            <h2>PlusEMU</h2>
                            <p>{session?.userName || t('emustats.operatore', 'Operator')}</p>
                        </div>
                        <nav className="nitro-emustats__nav">
                            {navItems.map((item) => (
                                <button
                                    key={item.key}
                                    className={`nitro-emustats__nav-button ${section === item.key ? 'is-active' : ''}`}
                                    onClick={() => setSection(item.key)}
                                    type="button"
                                >
                                    <span>{item.label}</span>
                                    {typeof item.count === 'number' && <strong>{item.count}</strong>}
                                </button>
                            ))}
                        </nav>
                        <div className="nitro-emustats__sidebar-footer">
                            <button className="ui-pill ui-pill--accent ui-pill--wide" onClick={() => setVersion((value) => value + 1)} type="button">
                                {t('emustats.aggiorna_ora', 'Update now')}
                            </button>
                            <p>{localizeWithFallback('emustats.aggiornamento_automatico', 'Refreshes every %seconds% s', ['seconds'], [String(REFRESH_INTERVAL_MS / 1000)])}</p>
                        </div>
                    </aside>
                    <section className="nitro-emustats__main">
                        <div className="nitro-emustats__header">
                            <div>
                                <h1>{navItems.find((item) => item.key === section)?.label || t('emustats.panoramica', 'Overview')}</h1>
                                <p>{t('emustats.vista_in_tempo_reale_su', "Live view of the emulator's health, activity and Wired performance.")}</p>
                            </div>
                            {overview && (
                                <div className="nitro-emustats__status-pill" data-status={overview.guiStatus}>
                                    {statusLabel(overview.guiStatus)}
                                </div>
                            )}
                        </div>
                        {error && <div className="ui-alert ui-alert--error">{error}</div>}
                        {isLoading && !snapshot && <div className="nitro-emustats__empty">{t('emustats.caricamento_statistiche', 'Loading stats…')}</div>}
                        {!isLoading && !snapshot && !error && <div className="nitro-emustats__empty">{t('emustats.nessuna_statistica_disponibile_al_momento', 'No stats available right now.')}</div>}
                        {snapshot && (
                            <div className="nitro-emustats__body" style={{ '--emustats-section': `"${section}"` } as CSSProperties}>
                                {content}
                            </div>
                        )}
                    </section>
                </div>
            </NitroCardContentView>
        </NitroCardView>
    );
};
