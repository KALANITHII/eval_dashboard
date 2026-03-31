import { useState, useEffect, useMemo, useCallback } from 'react'
import SearchBar from './components/SearchBar'
import ChipBar from './components/ChipBar'
import ExperimentList from './components/ExperimentList'
import IndexSummaryCard from './components/IndexSummaryCard'
import ExperimentTable, { DEFAULT_VISIBLE_COLUMNS } from './components/ExperimentTable'
import Panel from './components/Panel'
import { useIndexData } from './hooks/useIndexData'
import { useExperiment } from './hooks/useExperiment'

export default function App() {
    const [baseExperimentData, setBaseExperimentData] = useState(null)
    const [baseTableName, setBaseTableName] = useState(null)

    const handleBaseLoad = useCallback((data) => {
        setBaseExperimentData(data ?? null)
    }, [])

    const handleBaseTableName = useCallback((name) => {
        setBaseTableName(name ?? null)
    }, [])

    return (
        <div className="flex flex-col h-full bg-gray-950 text-gray-100 overflow-hidden">

            {/* ── App header ─────────────────────────────────────────────── */}
            <header className="shrink-0 flex items-center gap-3 px-5 py-2.5 bg-gray-950 border-b border-gray-800">
                <svg className="h-4 w-4 text-amber-400 shrink-0" viewBox="0 0 16 16" fill="currentColor">
                    <rect x="1" y="1" width="6" height="6" rx="0.5" opacity="0.7" />
                    <rect x="9" y="1" width="6" height="6" rx="0.5" />
                    <rect x="1" y="9" width="6" height="6" rx="0.5" />
                    <rect x="9" y="9" width="6" height="6" rx="0.5" opacity="0.7" />
                </svg>
                <span className="text-sm font-semibold tracking-tight text-gray-100">
                    RAG Metrics Explorer
                </span>
                <span className="text-xs text-gray-600 hidden md:block">
                    Browse, filter and compare RAG experiment runs side-by-side
                </span>
            </header>

            {/* ── Dual-panel layout ───────────────────────────────────────── */}
            <div className="flex flex-1 overflow-hidden min-h-0">

                {/* Base panel — inline (to expose tableName) */}
                <div className="flex-1 min-w-0 overflow-hidden">
                    <BasePanelInline
                        onExperimentLoad={handleBaseLoad}
                        onTableNameChange={handleBaseTableName}
                    />
                </div>

                {/* Vertical divider */}
                <div className="w-px shrink-0 bg-gray-800" />

                {/* Compare panel */}
                <div className="flex-1 min-w-0 overflow-hidden">
                    <Panel
                        side="compare"
                        baseData={baseExperimentData}
                        baseTableName={baseTableName}
                        onExperimentLoad={() => { }}
                    />
                </div>
            </div>
        </div>
    )
}

/**
 * Base panel implementation (inline component so we can expose selectedRow.table_name
 * to App without prop-drilling through Panel.jsx's internal state).
 * Functionally identical to Panel.jsx but for side="base".
 */
function BasePanelInline({ onExperimentLoad, onTableNameChange }) {
    const [searchQuery, setSearchQuery] = useState('')
    const [columnFilters, setColumnFilters] = useState({})
    const [selectedRow, setSelectedRow] = useState(null)
    const [visibleColumns, setVisibleColumns] = useState(DEFAULT_VISIBLE_COLUMNS)

    const { data: indexRows, loading: loadingIndex, error: indexError, refetch } = useIndexData()
    const { data: experimentData, loading: loadingExperiment, error: expError } =
        useExperiment(selectedRow?.table_name ?? null)

    // Notify App of data and table name changes
    useEffect(() => { onExperimentLoad(experimentData ?? null) }, [experimentData])
    useEffect(() => { onTableNameChange(selectedRow?.table_name ?? null) }, [selectedRow])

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

        // Column filters
        Object.entries(columnFilters).forEach(([col, values]) => {
            if (values.length > 0) {
                rows = rows.filter((r) => values.includes(r[col]))
            }
        })

        return rows
    }, [indexRows, searchQuery, columnFilters, selectedRow])

    const handleFilterChange = useCallback((col, values) => {
        setColumnFilters((prev) => {
            const next = { ...prev }
            if (values.length === 0) delete next[col]
            else next[col] = values
            return next
        })
    }, [])

    const toggleColumn = useCallback((c) =>
        setVisibleColumns((p) => p.includes(c) ? p.filter((x) => x !== c) : [...p, c]), [])

    const handleClear = () => {
        setSelectedRow(null)
        setSearchQuery('')
        setColumnFilters({})
    }

    return (
        <div className="flex flex-col h-full overflow-hidden bg-gray-900">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-amber-900 bg-gray-950 shrink-0">
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                    📊 Base Panel
                </span>
                {selectedRow && (
                    <button
                        onClick={handleClear}
                        className="flex items-center gap-1.5 px-2 py-1 text-[10px] text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded transition-all focus:outline-none"
                    >
                        <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m0 0H15" />
                        </svg>
                        Reload List
                    </button>
                )}
            </div>

            {/* Search + chips */}
            <div className="shrink-0 px-3 pt-3 pb-2 border-b border-gray-800">
                <SearchBar value={searchQuery} onChange={setSearchQuery} />
                <ChipBar
                    indexRows={indexRows}
                    columnFilters={columnFilters}
                    onFilterChange={handleFilterChange}
                />
            </div>

            {/* Experiment list */}
            <div className="overflow-y-auto border-b border-gray-800" style={{ maxHeight: '30%' }}>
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
                        <button onClick={refetch} className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-2">
                            Retry
                        </button>
                    </div>
                )}
            </div>

            {/* Summary card */}
            <div className="shrink-0">
                <IndexSummaryCard row={selectedRow} side="base" />
            </div>

            {/* Table */}
            <ExperimentTable
                data={experimentData}
                tableName={selectedRow?.table_name ?? null}
                visibleColumns={visibleColumns}
                onColumnToggle={toggleColumn}
                baseData={null}
                loading={loadingExperiment}
            />

            {expError && (
                <div className="shrink-0 px-3 py-1.5 bg-red-950 border-t border-red-900">
                    <span className="text-xs text-red-400">{expError}</span>
                </div>
            )}
        </div>
    )
}
