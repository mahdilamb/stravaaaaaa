/** Format a distance in meters for display: "500 m" under 1 km, otherwise km. */
export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 1000) {
    return `${Math.max(0, Math.round(meters))} m`
  }
  const km = meters / 1000
  if (km < 10) return `${km.toFixed(1)} km`
  return `${Math.round(km).toLocaleString()} km`
}
