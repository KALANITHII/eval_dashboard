import { formatMetric, getMetricColor } from '../utils/formatUtils'

const COLOR_MAP = {
    green: 'bg-green-900 text-green-300',
    yellow: 'bg-yellow-900 text-yellow-300',
    red: 'bg-red-900 text-red-300',
    grey: 'bg-gray-700 text-gray-400',
}

/**
 * Colored metric value badge.
 * Props: { value: number | null }
 */
export default function MetricBadge({ value }) {
    const color = getMetricColor(value)
    return (
        <span
            className={`inline-block px-1.5 py-0.5 rounded text-xs font-mono tabular-nums ${COLOR_MAP[color]}`}
        >
            {formatMetric(value)}
        </span>
    )
}
