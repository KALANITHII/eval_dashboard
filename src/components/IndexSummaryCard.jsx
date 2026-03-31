import { formatMetric, formatBoolean, formatTimestamp } from '../utils/formatUtils'
import MetricBadge from './MetricBadge'

const BOOL_COLS = ['hybrid_search', 'query_reformulation', 'reranking']
const METRIC_COLS = [
    'mrr_average', 'recall_average', 'precision_average', 'ndcg_average',
    'faithfulness_average', 'context_precision_average', 'answer_correctness_average',
]

/**
 * Summary card for the selected index row.
 * Props: { row: IndexRow | null, side: "base"|"compare", baseTableName?: string }
 */
export default function IndexSummaryCard({ row, side, baseTableName }) {
    const isCompare = side === 'compare'
    const accentClass = isCompare ? 'text-cyan-400 border-cyan-800' : 'text-amber-400 border-amber-800'
    const labelClass = isCompare ? 'text-cyan-500' : 'text-amber-500'

    if (!row) {
        return (
            <div className="px-3 py-3 border border-gray-800 rounded mx-2 my-2 bg-gray-900">
                <p className="text-xs text-gray-600 text-center">
                    Select an experiment from the list above
                </p>
            </div>
        )
    }

    return (
        <div className={`mx-2 my-2 border rounded bg-gray-900 overflow-hidden ${accentClass}`}>
            {/* Header */}
            <div className={`px-3 py-2 border-b flex items-center justify-between ${accentClass}`}>
                <span className={`text-xs font-semibold uppercase tracking-widest ${labelClass}`}>
                    {isCompare ? 'COMPARE' : 'BASE'}: {row.table_name}
                </span>
                {isCompare && baseTableName && (
                    <span className="text-[10px] bg-cyan-900/40 text-cyan-300 border border-cyan-700 rounded px-1.5 py-0.5">
                        ⚡ with: {baseTableName}
                    </span>
                )}
            </div>

            {/* Metadata grid */}
            <div className="px-3 py-2 grid grid-cols-2 gap-x-4 gap-y-1">
                {/* Timestamp */}
                <SummaryRow label="timestamp" value={formatTimestamp(row.timestamp)} />

                {/* Boolean flags */}
                {BOOL_COLS.map((col) => (
                    <SummaryRow key={col} label={col} value={formatBoolean(row[col])} />
                ))}

                {/* Metric averages */}
                {METRIC_COLS.map((col) => (
                    <div key={col} className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-gray-500 truncate">
                            {col.replace(/_average$/, '').replace(/_/g, ' ')}
                        </span>
                        <MetricBadge value={row[col]} />
                    </div>
                ))}
            </div>
        </div>
    )
}

function SummaryRow({ label, value }) {
    return (
        <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-gray-500 truncate">{label}</span>
            <span className="text-xs text-gray-300 font-mono">{value}</span>
        </div>
    )
}
