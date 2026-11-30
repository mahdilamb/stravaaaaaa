import type { Meta, StoryObj } from '@storybook/react-vite'
import type { Activity } from '../../types'
import { ActivityTypeSelector } from '../ActivityTypeSelector'
import { fn } from 'storybook/test'

/** Sample activities so per-type stats (counts + distances) show in tooltips */
let sampleId = 0
const makeActivity = (category: Activity['category'], distance: number): Activity => ({
  id: ++sampleId,
  name: 'Morning workout',
  sport_type: 'Run',
  category,
  start_date: '2026-01-01T08:00:00Z',
  start_date_local: '2026-01-01T08:00:00Z',
  distance,
  moving_time: 1800,
  elapsed_time: 2000,
  total_elevation_gain: 50,
  polyline: null,
  start_latlng: null,
  end_latlng: null,
  coordinates: [],
})

const statsActivities: Activity[] = [
  ...Array.from({ length: 120 }, () => makeActivity('ride', 32_000)),
  ...Array.from({ length: 95 }, () => makeActivity('run', 8_000)),
  ...Array.from({ length: 40 }, () => makeActivity('walk', 4_000)),
  ...Array.from({ length: 25 }, () => makeActivity('trail', 15_000)),
  ...Array.from({ length: 30 }, () => makeActivity('swim', 1_500)),
  ...Array.from({ length: 12 }, () => makeActivity('water', 2_000)),
  ...Array.from({ length: 8 }, () => makeActivity('winter', 6_000)),
  ...Array.from({ length: 7 }, () => makeActivity('workout', 0)),
  ...Array.from({ length: 5 }, () => makeActivity('sport', 0)),
]

const meta: Meta<typeof ActivityTypeSelector> = {
  title: 'Sidebar/ActivityTypeSelector',
  component: ActivityTypeSelector,
  args: {
    selected: 'all',
    onChange: fn(),
    onToggleExclude: fn(),
    excludedTypes: [],
    counts: { all: 342, ride: 120, run: 95, walk: 40, trail: 25, swim: 30, water: 12, winter: 8, workout: 7, sport: 5 },
    statsActivities,
  },
}

export default meta
type Story = StoryObj<typeof ActivityTypeSelector>

export const Default: Story = {}

export const RunSelected: Story = {
  args: { selected: 'run' },
}

export const WithExclusions: Story = {
  args: { excludedTypes: ['swim', 'winter'] },
}

export const FewTypes: Story = {
  args: { counts: { all: 50, ride: 30, run: 20 }, statsActivities: statsActivities.slice(0, 150) },
}
