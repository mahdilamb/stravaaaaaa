import { useMemo } from 'react'
import type { Activity, ActivityCategory, ActivityFilterType } from '../types'
import { DISTANCE_CHIPS, DISTANCE_BRACKETS, resolveCategories } from '../utils/constants'
import { Tooltip } from './Tooltip'

interface Props {
  activityType: ActivityFilterType
  selected: number | null
  onChange: (meters: number | null) => void
  activities: Activity[]
}

export function DistanceFilter({ activityType, selected, onChange, activities }: Props) {
  const categories = resolveCategories(activityType)
  // Hide for 'all' or composite types
  if (!categories || categories.length > 1) return null

  const singleCategory = categories[0] as ActivityCategory
  const chips = DISTANCE_CHIPS[singleCategory]
  const brackets = DISTANCE_BRACKETS[singleCategory]

  const chipCounts = useMemo(() => {
    if (!chips) return []
    const typed = activities.filter(a => a.category === singleCategory)
    return chips.map(chip => {
      const tolerance = chip.meters * 0.1
      const count = typed.filter(a => a.distance >= chip.meters - tolerance).length
      return { ...chip, count }
    })
  }, [activities, activityType, chips])

  const visibleChips = chipCounts.filter(c => c.count > 0)

  if (!chips) return null

  return (
    <div className="distance-filter">
      <label className="section-label">Distance</label>
      {visibleChips.length > 0 && (
        <div className="distance-chips">
          {visibleChips.map(chip => (
            <Tooltip
              key={chip.meters}
              title={`${chip.label} and longer`}
              description={`${chip.count} ${chip.count === 1 ? 'activity' : 'activities'}. ${selected === chip.meters ? 'Click again to clear this filter.' : 'Click to show only these distances.'}`}
              placement="top"
            >
              <button
                className={`chip ${selected === chip.meters ? 'active' : ''}`}
                onClick={() => onChange(selected === chip.meters ? null : chip.meters)}
                aria-label={`${chip.label} and longer, ${chip.count} activities`}
              >
                {chip.label} <span className="chip-count">{chip.count}</span>
              </button>
            </Tooltip>
          ))}
        </div>
      )}
      {selected === null && brackets && (
        <div className="color-legend">
          {brackets.map(b => (
            <Tooltip
              key={b.label}
              title={b.label}
              description="Routes in this distance bracket use this color on the map."
              placement="top"
            >
              <div className="legend-item">
                <span className="legend-swatch" style={{ backgroundColor: b.color }} />
                <span className="legend-label">{b.label}</span>
              </div>
            </Tooltip>
          ))}
        </div>
      )}
    </div>
  )
}
