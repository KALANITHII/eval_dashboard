import { formatMetric, formatBoolean, formatTimestamp } from '../utils/formatUtils'
import MetricBadge from './MetricBadge'

const BOOL_KEYS = ['hybrid_search', 'query_reformulation', 'reranking']
const METRIC_KEYS = [
    'mrr_average', 'recall_average', 'precision_average', 'ndcg_average',
    'faithfulness_average', 'context_precision_average', 'answer_correctness_average',
]

/**
 * Selectable list of index rows (experiments).
 * Props: { rows, activeChips, selectedTableName, onSelect, loading, error }
 */
export default function ExperimentList({ rows, activeChips, selectedTableName, onSelect, loading, error }) {
    if (loading) {
        return (
            <div className="p-2 space-y-1.5">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-9 rounded bg-gray-800 animate-pulse" />
                ))}
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-3 text-center">
                <p className="text-xs text-red-400 font-medium">Failed to load experiments</p>
                <p className="text-xs text-gray-500 mt-0.5">{error}</p>
            </div>
        )
    }

    if (!rows || rows.length === 0) {
        return (
            <p className="px-3 py-4 text-xs text-gray-500 text-center">
                No experiments match your search.
            </p>
        )
    }

    return (
        <div>
            {rows.map((row) => {
                const selected = row.table_name === selectedTableName
                return (
                    <button
                        key={row.table_name}
                        onClick={() => onSelect(row)}
                        className={[
                            'w-full text-left px-3 py-2 border-l-2 transition-colors duration-100',
                            'focus:outline-none hover:bg-gray-800',
                            selected
                                ? 'border-amber-400 bg-gray-800'
                                : 'border-transparent bg-transparent',
                        ].join(' ')}
                    >
                        {/* Table name */}
                        <span className="block font-mono text-xs font-semibold text-gray-100 truncate">
                            {row.table_name}
                        </span>

                        {/* Active chip metadata */}
                        {activeChips.length > 0 && (
                            <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                                {activeChips.map((chip) => (
                                    <ChipValue key={chip} chipKey={chip} row={row} />
                                ))}
                            </div>
                        )}
                    </button>
                )
            })}
        </div>
    )
}

function ChipValue({ chipKey, row }) {
    const val = row[chipKey]
    let display

    if (chipKey === 'timestamp') {
        display = <span className="text-gray-300">{formatTimestamp(val)}</span>
    } else if (BOOL_KEYS.includes(chipKey)) {
        display = <span className="text-gray-300">{formatBoolean(val)}</span>
    } else if (METRIC_KEYS.includes(chipKey)) {
        display = <MetricBadge value={val} />
    } else {
        display = <span className="text-gray-300">{val ?? '—'}</span>
    }

    return (
        <span className="flex items-center gap-1 text-[10px]">
            <span className="text-gray-500">{chipKey.replace(/_average$/, '')}:</span>
            {display}
        </span>
    )
}
