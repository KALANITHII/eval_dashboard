import { formatMetric, getMetricColor } from '../utils/formatUtils'

const COLOR_MAP = {
    green: 'bg-[var(--metric-green-bg)] text-[var(--metric-green-text)] border-[var(--metric-green-border)]',
    yellow: 'bg-[var(--metric-yellow-bg)] text-[var(--metric-yellow-text)] border-[var(--metric-yellow-border)]',
    red: 'bg-[var(--metric-red-bg)] text-[var(--metric-red-text)] border-[var(--metric-red-border)]',
    grey: 'bg-[var(--metric-grey-bg)] text-[var(--metric-grey-text)] border-[var(--metric-grey-border)]',
}

/**
 * Colored metric value badge.
 * Props: { value: number | null }
 */
export default function MetricBadge({ value }) {
    const color = getMetricColor(value)
    return (
        <span
            className={`inline-block px-1.5 py-0.5 rounded-md text-[10px] font-black font-mono tabular-nums border transition-colors ${COLOR_MAP[color]}`}
        >
            {formatMetric(value)}
        </span>
    )
}
