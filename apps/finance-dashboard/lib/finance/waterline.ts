/** Where each value sits, from 0 at the bottom of the plot to 1 at the top. */
export type Plotted = { x: number; y: number }

const round = (n: number) => Math.round(n * 100) / 100

/**
 * Points spread evenly over a box `width` by `height`, the highest value at `top` and the lowest at
 * `bottom`, in pixels from the top of the box.
 */
export function plot(values: number[], width: number, top: number, bottom: number): Plotted[] {
  const low = Math.min(...values)
  const high = Math.max(...values)
  const range = high - low || 1
  const last = Math.max(1, values.length - 1)
  return values.map((value, i) => ({ x: round((width * i) / last), y: round(bottom - ((bottom - top) * (value - low)) / range) }))
}

/** Each point's height averaged with its neighbours, `reach` to either side. */
export const calm = (points: Plotted[], reach: number): Plotted[] =>
  points.map((point, i) => {
    const near = points.slice(Math.max(0, i - reach), i + reach + 1)
    return { x: point.x, y: round(near.reduce((total, each) => total + each.y, 0) / near.length) }
  })

/**
 * A smooth curve through every point that never rises above or dips below its neighbours, as an SVG
 * path (monotone cubic interpolation). Only exact arithmetic, so every browser draws the same one.
 */
export function curve(points: Plotted[]) {
  const n = points.length
  if (n === 0) return ""
  if (n === 1) return `M${points[0]!.x},${points[0]!.y}`
  const slopes = points.slice(1).map((point, i) => {
    const before = points[i]!
    return point.x === before.x ? 0 : (point.y - before.y) / (point.x - before.x)
  })
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1]
    const after = slopes[i]
    if (before === undefined) return after!
    if (after === undefined) return before
    // Flat at a peak or a trough, and elsewhere the harmonic mean, which never overshoots.
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })
  let path = `M${points[0]!.x},${points[0]!.y}`
  for (let i = 1; i < n; i++) {
    const from = points[i - 1]!
    const to = points[i]!
    const third = (to.x - from.x) / 3
    path += `C${round(from.x + third)},${round(from.y + tangents[i - 1]! * third)} ${round(to.x - third)},${round(to.y - tangents[i]! * third)} ${to.x},${to.y}`
  }
  return path
}
