import { useMemo } from 'react'
import { formatMetric, formatBoolean, parsePillList, getMetricColor, cn } from '../utils/formatUtils'
import { computeDiff, METRIC_COLUMNS } from '../utils/diffUtils'
import MetricBadge from './MetricBadge'
import PillList from './PillList'
import ColumnDropdown from './ColumnDropdown'
import ExportCSVButton from './ExportCSVButton'

const LIST_COLS = ['vector_search', 'bm25', 'before_rr', 'after_rr', 'retrived']
const BOOL_COLS = ['hybrid_search', 'query_reformulation', 'reranking']

export const DEFAULT_VISIBLE_COLUMNS = [
    'question', 'type',
    'mrr', 'recall', 'precision', 'ndcg',
    'faithfulness', 'context_precision', 'answer_correctness',
]

export const ALL_COLUMNS = [
    'question', 'type', 'top_k', 'reformulated_question',
    'vector_search', 'bm25', 'before_rr', 'after_rr', 'retrived',
    'mrr', 'recall', 'precision', 'ndcg',
    'faithfulness', 'context_precision', 'answer_correctness',
    'hybrid_search', 'query_reformulation', 'reranking',
]

/**
 * Main experiment data table with diff highlighting.
 * Props:
 *   data           – ExperimentRow[] | null
 *   tableName      – string
 *   visibleColumns – string[]
 *   onColumnToggle – fn(col)
 *   baseData       – ExperimentRow[] | null (compare panel only)
 *   loading        – bool
 */
export default function ExperimentTable({
    data,
    tableName,
    visibleColumns,
    onColumnToggle,
    baseData,
    loading,
}) {
    const diffMap = useMemo(
        () => (baseData && data ? computeDiff(baseData, data) : null),
        [baseData, data],
    )

    return (
        <div className="flex flex-col flex-1 overflow-hidden border-t border-gray-800 min-h-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-900 shrink-0 border-b border-gray-800">
                {/* Comparison badge (compare panel) */}
                {baseData && tableName && (
                    <span className="text-[10px] bg-cyan-900/40 text-cyan-300 border border-cyan-800 rounded px-2 py-0.5 font-mono">
                        ⚡ Comparing with base
                    </span>
                )}
                <div className="flex-1" />
                <div className="flex items-center gap-2">
                    <ColumnDropdown
                        allColumns={ALL_COLUMNS}
                        visibleColumns={visibleColumns}
                        onToggle={onColumnToggle}
                    />
                    <ExportCSVButton tableName={tableName} />
                </div>
            </div>

            {/* Table area */}
            {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 text-sm text-gray-500 bg-gray-950">
                    <span className="inline-block h-6 w-6 rounded-full border-2 border-gray-600 border-t-amber-400 animate-spin" />
                    Loading experiment data…
                </div>
            ) : !data ? (
                <div className="flex-1 flex items-center justify-center text-sm text-gray-600 bg-gray-950">
                    No experiment selected — pick one from the list above
                </div>
            ) : (
                <div className="flex-1 overflow-auto">
                    <table className="min-w-max w-full text-xs border-separate border-spacing-0">
                        <thead className="sticky top-0 z-10">
                            <tr>
                                <th className="px-2 py-2 text-center text-[10px] uppercase tracking-widest text-gray-500 bg-gray-900 border-b border-r border-gray-800 w-8 font-semibold">
                                    #
                                </th>
                                {visibleColumns.map((col) => (
                                    <th
                                        key={col}
                                        className="px-3 py-2 text-left text-[10px] uppercase tracking-widest text-gray-500 bg-gray-900 border-b border-gray-800 whitespace-nowrap font-semibold"
                                    >
                                        {col}
                                        {diffMap && METRIC_COLUMNS.includes(col) && (
                                            <span className="ml-1 text-gray-700 normal-case tracking-normal font-normal">Δ</span>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((row, idx) => (
                                <DataRow
                                    key={row.id ?? idx}
                                    row={row}
                                    idx={idx}
                                    visibleColumns={visibleColumns}
                                    diff={diffMap?.get(row.question)}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

/* ── Table row ────────────────────────────────────────────────────── */

function DataRow({ row, idx, visibleColumns, diff }) {
    const isOdd = idx % 2 === 0
    return (
        <tr className={cn(
            'hover:bg-gray-800 transition-colors duration-75',
            isOdd ? 'bg-gray-950' : 'bg-gray-900',
        )}>
            <td className="px-2 py-1.5 text-center text-gray-600 border-r border-gray-800 font-mono tabular-nums">
                {idx + 1}
            </td>
            {visibleColumns.map((col) => (
                <td key={col} className="px-3 py-1.5 border-b border-gray-800 max-w-xs">
                    <Cell col={col} row={row} diff={diff} />
                </td>
            ))}
        </tr>
    )
}

/* ── Cell renderer ────────────────────────────────────────────────── */

function Cell({ col, row, diff }) {
    const value = row[col]

    // Metric columns — colored badge + diff
    if (METRIC_COLUMNS.includes(col)) {
        const cellDiff = diff?.get(col)
        const hasDiff = cellDiff && cellDiff.direction !== 'same'
        return (
            <span
                className={cn(
                    'flex items-center gap-1.5 rounded px-1',
                    hasDiff && cellDiff.direction === 'up' && 'bg-green-950',
                    hasDiff && cellDiff.direction === 'down' && 'bg-red-950',
                )}
            >
                <MetricBadge value={value} />
                {hasDiff && (
                    <span className={cn(
                        'text-[10px] font-mono tabular-nums',
                        cellDiff.direction === 'up' ? 'text-green-400' : 'text-red-400',
                    )}>
                        {cellDiff.direction === 'up' ? '▲' : '▼'}
                        {Math.abs(cellDiff.delta).toFixed(4)}
                    </span>
                )}
            </span>
        )
    }

    // List columns
    if (LIST_COLS.includes(col)) {
        return <PillList value={value} />
    }

    // Boolean columns
    if (BOOL_COLS.includes(col)) {
        return <span className="text-sm">{formatBoolean(value)}</span>
    }

    // Question / long text
    if (col === 'question' || col === 'reformulated_question') {
        return (
            <span className="block text-gray-200 leading-relaxed" style={{ maxWidth: '26rem' }}>
                {value || <span className="text-gray-600">—</span>}
            </span>
        )
    }

    // Type — small badge
    if (col === 'type') {
        return value ? (
            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-800 text-gray-300 border border-gray-700">
                {value}
            </span>
        ) : <span className="text-gray-600">—</span>
    }

    // Default scalar
    return (
        <span className={cn('font-mono', value !== null && value !== undefined ? 'text-gray-300' : 'text-gray-600')}>
            {value ?? '—'}
        </span>
    )
}
