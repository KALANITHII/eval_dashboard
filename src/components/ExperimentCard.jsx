import { useMemo } from 'react'
import { formatMetric, formatTimestamp, getMetricColorClass } from '../utils/formatUtils'
import MetricBadge from './MetricBadge'
import { cn } from '../utils/formatUtils'

const PREVIEW_METRICS = ['mrr', 'recall', 'ndcg', 'answer_correctness']

/**
 * A single experiment card in the sidebar.
 * Props:
 *   row            – index table row object
 *   selected       – bool, this experiment is the primary selection
 *   isCompare      – bool, this experiment is the comparison target
 *   onSelect       – fn(row) – set as primary
 *   onCompare      – fn(row) – set as compare / unset if already compare
 */
export default function ExperimentCard({ row, selected, isCompare, onSelect, onCompare }) {
    const badges = useMemo(() =>
        PREVIEW_METRICS.map((key) => {
            const val = row[`${key}_average`]
            return { key, val, colorClass: getMetricColorClass(val) }
        }), [row])

    const handleCompare = (e) => {
        e.stopPropagation()
        onCompare(row)
    }

    const timestamp = formatTimestamp(row.timestamp)

    return (
        <button
            onClick={() => onSelect(row)}
            aria-pressed={selected}
            className={cn(
                'w-full text-left px-4 py-3 border-b border-border transition-colors duration-100',
                'focus:outline-none focus:ring-1 focus:ring-inset focus:ring-zinc-500',
                selected
                    ? 'bg-accent text-foreground'
                    : 'bg-card text-foreground/80 hover:bg-accent/50',
            )}
        >
            {/* Name + timestamp */}
            <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className="text-xs font-medium font-mono truncate max-w-[160px] text-foreground">
                    {row.table_name}
                </span>
                <span className="text-[10px] text-muted-foreground shrink-0">{timestamp}</span>
            </div>

            {/* Feature flags */}
            <div className="flex gap-1 flex-wrap mb-2">
                {row.hybrid_search === 1 && <Chip label="Hybrid" />}
                {row.query_reformulation === 1 && <Chip label="Reform." />}
                {row.reranking === 1 && <Chip label="Rerank" />}
            </div>

            {/* Metric previews */}
            <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                {badges.map(({ key, val, colorClass }) => (
                    <MetricBadge
                        key={key}
                        label={key.toUpperCase()}
                        value={formatMetric(val)}
                        colorClass={colorClass}
                    />
                ))}
            </div>

            {/* Compare button */}
            <div className="mt-2 flex justify-end">
                <span
                    role="button"
                    tabIndex={0}
                    onClick={handleCompare}
                    onKeyDown={(e) => e.key === 'Enter' && handleCompare(e)}
                    className={cn(
                        'text-[10px] px-2 py-0.5 rounded border transition-colors duration-100',
                        isCompare
                            ? 'border-zinc-500 text-zinc-300 bg-zinc-700/40'
                            : 'border-border text-muted-foreground hover:border-zinc-500 hover:text-foreground',
                    )}
                >
                    {isCompare ? '✓ Comparing' : 'Compare'}
                </span>
            </div>
        </button>
    )
}

function Chip({ label }) {
    return (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground border border-border">
            {label}
        </span>
    )
}
