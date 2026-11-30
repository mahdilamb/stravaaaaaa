import { describe, expect, it } from 'vitest'
import { formatDistance } from '../format'

describe('formatDistance', () => {
  it('formats sub-kilometer distances in meters', () => {
    expect(formatDistance(500)).toBe('500 m')
    expect(formatDistance(0)).toBe('0 m')
    expect(formatDistance(12.4)).toBe('12 m')
  })

  it('formats kilometer distances with one decimal under 10 km', () => {
    expect(formatDistance(5000)).toBe('5.0 km')
    expect(formatDistance(9999)).toBe('10.0 km') // boundary rounds into km
  })

  it('formats large distances as whole kilometers', () => {
    expect(formatDistance(42200)).toBe('42 km')
    expect(formatDistance(21100)).toBe('21 km')
    expect(formatDistance(1234567)).toBe('1,235 km')
  })
})
