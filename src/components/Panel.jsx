import { useState, useEffect, useMemo, useCallback } from 'react'
import SearchBar from './SearchBar'
import ChipBar from './ChipBar'
import ExperimentList from './ExperimentList'
import IndexSummaryCard from './IndexSummaryCard'
import ExperimentTable, { DEFAULT_VISIBLE_COLUMNS, ALL_COLUMNS } from './ExperimentTable'
import { useIndexData } from '../hooks/useIndexData'
import { useExperiment } from '../hooks/useExperiment'

/**
 * Self-contained experiment panel (base or compare).
 * Props:
 *   side            – "base" | "compare"
 *   baseData        – ExperimentRow[] | null (compare panel only — base experiment rows for diff)
 *   baseTableName   – string | null (compare panel only — name label for summary card badge)
 *   onExperimentLoad – fn(data: ExperimentRow[] | null)
 *   onTableNameChange – fn(name: string | null)
 */
export default function Panel({ side, baseData, baseTableName, onExperimentLoad, onTableNameChange }) {
    const isCompare = side === 'compare'

    // ── Index data ───────────────────────────────────────────────────────
    const { data: indexRows, loading: loadingIndex, error: indexError, refetch } = useIndexData()

    // ── Local filter state ───────────────────────────────────────────────
    const [searchQuery, setSearchQuery] = useState('')
    const [columnFilters, setColumnFilters] = useState({})

    // ── Selection ────────────────────────────────────────────────────────
    const [selectedRow, setSelectedRow] = useState(null)

    // ── Experiment data ──────────────────────────────────────────────────
    const { data: experimentData, loading: loadingExperiment, error: expError } =
        useExperiment(selectedRow?.table_name ?? null)

    // Notify parent when experiment data changes
    useEffect(() => {
        onExperimentLoad(experimentData ?? null)
    }, [experimentData, onExperimentLoad])

    // Notify parent when table name changes
    useEffect(() => {
        if (onTableNameChange) {
            onTableNameChange(selectedRow?.table_name ?? null)
        }
    }, [selectedRow, onTableNameChange])

    // ── Column visibility ────────────────────────────────────────────────
    const [visibleColumns, setVisibleColumns] = useState(DEFAULT_VISIBLE_COLUMNS)

    const toggleColumn = useCallback((col) => {
        setVisibleColumns((prev) =>
            prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
        )
    }, [])

    // ── Column filter toggle ──────────────────────────────────────────
    const handleFilterChange = useCallback((col, values) => {
        setColumnFilters((prev) => {
            const next = { ...prev }
            if (values.length === 0) delete next[col]
            else next[col] = values
            return next
        })
    }, [])

    // ── Filtered list ────────────────────────────────────────────────────
    const filteredRows = useMemo(() => {
        if (!indexRows) return []

        // If an experiment is selected, only show that one (clutter reduction)
        if (selectedRow) {
            return [selectedRow]
        }

        let rows = indexRows

        // Search filter
        const q = searchQuery.toLowerCase().trim()
        if (q) {
            rows = rows.filter((r) => r.table_name.toLowerCase().includes(q))
        }

        // Column filters (AND between columns, OR within column values)
        Object.entries(columnFilters).forEach(([col, values]) => {
            if (values.length > 0) {
                rows = rows.filter((r) => values.includes(r[col]))
            }
        })

        return rows
    }, [indexRows, searchQuery, columnFilters, selectedRow])

    // ── Clear logic ─────────────────────────────────────────────────────
    const handleClear = () => {
        setSelectedRow(null)
        setSearchQuery('')
        setColumnFilters({})
        if (onTableNameChange) onTableNameChange(null)
    }

    // ── Accent colors ────────────────────────────────────────────────────
    const panelAccent = isCompare ? 'border-cyan-900' : 'border-amber-900'
    const headerAccent = isCompare
        ? 'text-cyan-400 border-cyan-900'
        : 'text-amber-400 border-amber-900'

    return (
        <div className={`flex flex-col h-full overflow-hidden border-r border-[var(--border-main)] bg-[var(--bg-panel)] transition-colors`}>

            {/* ── Panel header ─────────────────────────────────────────────── */}
            <div className={`flex items-center justify-between px-3.5 py-1.5 border-b border-[var(--border-main)] bg-[var(--bg-header)] shrink-0 transition-colors shadow-sm z-10`}>
                <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border ${isCompare ? 'text-cyan-600 bg-cyan-50 border-cyan-100 dark:bg-cyan-950/30 dark:border-cyan-900/50 dark:text-cyan-400' : 'text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-950/30 dark:border-amber-900/50 dark:text-amber-400'}`}>
                        {isCompare ? 'Compare' : 'Base'}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] font-black uppercase tracking-tight opacity-50">Intelligence Layer</span>
                </div>
                {selectedRow && (
                    <button
                        onClick={handleClear}
                        className="group flex items-center gap-1.5 px-2 py-1 text-[10px] text-red-500 font-black uppercase tracking-tighter hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-all focus:outline-none"
                    >
                        <svg className="h-3 w-3 transition-transform group-hover:rotate-180 duration-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m0 0H15" />
                        </svg>
                        Reset
                    </button>
                )}
            </div>

            {/* ── Sticky search + chips ─────────────────────────────────────── */}
            <div className="shrink-0 px-3 pt-3 pb-2 bg-[var(--bg-panel)] border-b border-[var(--border-main)] transition-colors">
                <SearchBar value={searchQuery} onChange={setSearchQuery} />
                <ChipBar
                    indexRows={indexRows}
                    columnFilters={columnFilters}
                    onFilterChange={handleFilterChange}
                />
            </div>

            {/* ── Experiment list (scrollable, max ~30%) ────────────────────── */}
            <div className="overflow-y-auto border-b border-[var(--border-main)] scrollbar-thin" style={{ maxHeight: '30%' }}>
                <ExperimentList
                    rows={filteredRows}
                    activeChips={Object.keys(columnFilters)}
                    selectedTableName={selectedRow?.table_name}
                    onSelect={setSelectedRow}
                    loading={loadingIndex}
                    error={indexError}
                />
                {indexError && (
                    <div className="px-3 pb-2">
                        <button
                            onClick={refetch}
                            className="text-xs text-[var(--accent)] hover:text-[var(--text-main)] underline underline-offset-2 transition-colors"
                        >
                            Retry Connection
                        </button>
                    </div>
                )}
            </div>

            {/* ── Summary card ─────────────────────────────────────────────── */}
            <div className="shrink-0">
                <IndexSummaryCard
                    row={selectedRow}
                    side={side}
                    baseTableName={isCompare ? baseTableName : undefined}
                />
            </div>

            {/* ── Experiment table (flex-1) ─────────────────────────────────── */}
            <ExperimentTable
                data={experimentData}
                tableName={selectedRow?.table_name ?? null}
                visibleColumns={visibleColumns}
                onColumnToggle={toggleColumn}
                baseData={isCompare ? baseData : null}
                loading={loadingExperiment}
            />

            {expError && (
                <div className="shrink-0 px-3 py-1.5 bg-red-900/10 border-t border-red-900/30">
                    <span className="text-xs text-red-500 font-medium">{expError}</span>
                </div>
            )}
        </div>
    )
}
