import { useState } from 'react'
import { parsePillList } from '../utils/formatUtils'

/**
 * Renders a comma-separated list as inline pills.
 * Shows first 3 items; "+N more" pill with tooltip for the rest.
 * Props: { value: string | null }
 */
export default function PillList({ value }) {
    const [showTooltip, setShowTooltip] = useState(false)
    const items = parsePillList(value)

    if (!items.length) {
        return <span className="text-gray-500 font-mono text-xs">—</span>
    }

    const visible = items.slice(0, 3)
    const overflow = items.slice(3)

    return (
        <div className="flex flex-wrap gap-1 items-center">
            {visible.map((item, i) => (
                <span
                    key={i}
                    className="inline-block px-1.5 py-0.5 bg-gray-700 text-gray-300 rounded text-xs font-mono border border-gray-600"
                >
                    {item}
                </span>
            ))}
            {overflow.length > 0 && (
                <div className="relative inline-block">
                    <span
                        className="inline-block px-1.5 py-0.5 bg-gray-600 text-gray-300 rounded text-xs font-mono cursor-default border border-gray-500 hover:bg-gray-500 transition-colors"
                        onMouseEnter={() => setShowTooltip(true)}
                        onMouseLeave={() => setShowTooltip(false)}
                    >
                        +{overflow.length} more
                    </span>
                    {showTooltip && (
                        <div className="absolute left-0 top-full mt-1 z-30 min-w-max max-w-xs bg-gray-800 border border-gray-600 rounded shadow-xl p-2">
                            <p className="text-xs text-gray-400 mb-1 font-semibold">All items:</p>
                            <div className="flex flex-wrap gap-1">
                                {overflow.map((item, i) => (
                                    <span key={i} className="text-xs font-mono text-gray-300 bg-gray-700 px-1.5 py-0.5 rounded">
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
