import { useState, useMemo, useCallback, useEffect } from 'react'
import SearchBar from './SearchBar'
import ChipBar from './ChipBar'
import ExperimentList from './ExperimentList'
import IndexSummaryCard from './IndexSummaryCard'
import ExperimentTable, { DEFAULT_VISIBLE_COLUMNS } from './ExperimentTable'
import { Link } from 'react-router-dom'
import Panel from './Panel'
import { useIndexData } from '../hooks/useIndexData'
import { useExperiment } from '../hooks/useExperiment'

export default function Dashboard() {
    const [baseExperimentData, setBaseExperimentData] = useState(null)
    const [baseTableName, setBaseTableName] = useState(null)

    const handleBaseLoad = useCallback((data) => {
        setBaseExperimentData(data ?? null)
    }, [])

    const handleBaseTableName = useCallback((name) => {
        setBaseTableName(name ?? null)
    }, [])

    return (
        <>
            {/* ── App header ─────────────────────────────────────────────── */}
            <header className="shrink-0 flex items-center justify-between px-5 py-2.5 bg-gray-950 border-b border-gray-800">
                <div className="flex items-center gap-3">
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
                </div>

                <Link
                    to="/analytics"
                    className="flex items-center gap-2 px-3 py-1.5 bg-indigo-900/20 border border-indigo-800/50 rounded text-[11px] font-bold text-indigo-400 hover:bg-indigo-900/40 hover:border-indigo-700 transition-all uppercase tracking-wider"
                >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M3 3v18h18M7 16l4-4 4 4 5-5" />
                    </svg>
                    View Analytics
                </Link>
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
        </>
    )
}

function BasePanelInline({ onExperimentLoad, onTableNameChange }) {
    const [searchQuery, setSearchQuery] = useState('')
    const [columnFilters, setColumnFilters] = useState({})
    const [selectedRow, setSelectedRow] = useState(null)
    const [visibleColumns, setVisibleColumns] = useState(DEFAULT_VISIBLE_COLUMNS)

    const { data: indexRows, loading: loadingIndex, error: indexError, refetch } = useIndexData()
    const { data: experimentData, loading: loadingExperiment, error: expError } =
        useExperiment(selectedRow?.table_name ?? null)

    useEffect(() => { onExperimentLoad(experimentData ?? null) }, [experimentData, onExperimentLoad])
    useEffect(() => { onTableNameChange(selectedRow?.table_name ?? null) }, [selectedRow, onTableNameChange])

    const filteredRows = useMemo(() => {
        if (!indexRows) return []
        if (selectedRow) return [selectedRow]

        let rows = indexRows
        const q = searchQuery.toLowerCase().trim()
        if (q) rows = rows.filter((r) => r.table_name.toLowerCase().includes(q))

        Object.entries(columnFilters).forEach(([col, values]) => {
            if (values.length > 0) rows = rows.filter((r) => values.includes(r[col]))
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

            <div className="shrink-0 px-3 pt-3 pb-2 border-b border-gray-800">
                <SearchBar value={searchQuery} onChange={setSearchQuery} />
                <ChipBar
                    indexRows={indexRows}
                    columnFilters={columnFilters}
                    onFilterChange={handleFilterChange}
                />
            </div>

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

            <IndexSummaryCard row={selectedRow} side="base" />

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
