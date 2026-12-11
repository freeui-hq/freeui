import * as React from "react"

import type { Card } from "@/lib/finance/types"

type Spot = readonly [x: number, y: number]

/** The drawing is a card's size in tenths of a millimetre. */
export const WIDTH = 856
export const HEIGHT = 540

/**
 * A chart of the water for each kind of card: the sun, the shore around it, and where the deep
 * begins. Shore and deep go round clockwise in as many points, and every contour lies part of the
 * way from one to the other.
 */
const CHARTS: Record<Card["kind"], { sun: Spot; radius: number; shore: Spot[]; deep: Spot[] }> = {
  credit: {
    sun: [622, 222],
    radius: 58,
    shore: [[722, 224], [706, 274], [666, 306], [616, 314], [566, 302], [530, 268], [520, 222], [530, 174], [564, 142], [614, 128], [668, 138], [708, 174]],
    deep: [[1010, 250], [960, 430], [840, 640], [690, 560], [420, 700], [330, 480], [170, 470], [300, 210], [190, 60], [420, -60], [640, -110], [930, -60]],
  },
  debit: {
    sun: [680, 182],
    radius: 52,
    shore: [[770, 184], [756, 226], [720, 256], [678, 262], [636, 252], [604, 222], [594, 180], [606, 138], [638, 108], [680, 98], [722, 110], [756, 142]],
    deep: [[1040, 190], [930, 330], [900, 560], [690, 520], [560, 700], [330, 640], [290, 420], [370, 250], [250, 90], [420, -110], [700, -60], [900, -60]],
  },
}

/** How many contours a chart has. */
const DEPTHS = 9

const to = (x: number, y: number) => `${Math.round(x)} ${Math.round(y)}`

/** A smooth closed line through some points, as an SVG path. It passes each one the way its neighbours lie. */
function loop(points: Spot[]) {
  const at = (i: number) => points[(i + points.length) % points.length]!
  const pull = (i: number, way: 1 | -1) => {
    const [x, y] = at(i)
    const [beforeX, beforeY] = at(i - 1)
    const [afterX, afterY] = at(i + 1)
    return to(x + (way * (afterX - beforeX)) / 6, y + (way * (afterY - beforeY)) / 6)
  }
  const curves = points.map((_, i) => `C${pull(i, 1)} ${pull(i + 1, -1)} ${to(...at(i + 1))}`)
  return `M${to(...at(0))}${curves.join("")}Z`
}

/** The contours of a chart from the deep to the shore, where they crowd together. */
const contours = ({ shore, deep }: { shore: Spot[]; deep: Spot[] }) =>
  Array.from({ length: DEPTHS }, (_, i) => {
    const t = 1 - i / (DEPTHS - 1)
    const out = t * (0.65 + 0.35 * t)
    return loop(shore.map(([x, y], k) => [x + (deep[k]![0] - x) * out, y + (deep[k]![1] - y) * out]))
  })

/** When the card leans, what stands higher on it moves further. --lean-x and --lean-y run from -1 to 1. */
const leaning = (height: number): React.CSSProperties => ({
  transform: `translate(calc(var(--lean-x) * ${height * 1.6}px), calc(var(--lean-y) * ${height * 1.6}px))`,
})

/**
 * The face of a card: a sea chart, cut in plates that step up out of the deep toward Halcyon's sun.
 * Its colours are the card's own (--deep, --shore, --line, --shade, --sun and --sun-low), and it
 * drifts from one set to another when they change.
 */
export function Water({ kind }: { kind: Card["kind"] }) {
  const id = React.useId()
  const { sun, radius } = CHARTS[kind]
  const [x, y] = sun
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full [&_*]:transition-[fill,stop-color] [&_*]:duration-900 motion-reduce:[&_*]:transition-none"
    >
      <defs>
        {/* The contours near the sun catch its light. */}
        <radialGradient id={`${id}-light`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={520}>
          <stop offset="10%" stopColor="var(--sun)" stopOpacity={0.95} />
          <stop offset="26%" stopColor="var(--sun)" stopOpacity={0.5} />
          <stop offset="42%" stopColor="var(--line)" stopOpacity={0.5} />
          <stop offset="100%" stopColor="var(--line)" stopOpacity={0.16} />
        </radialGradient>
        <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--sun)" />
          <stop offset="100%" stopColor="var(--sun-low)" />
        </linearGradient>
        {/* What is written on the card is on the left and at the foot, so the chart is quieter there. */}
        <linearGradient id={`${id}-left`}>
          <stop offset="0%" stopColor="var(--deep)" stopOpacity={0.8} />
          <stop offset="60%" stopColor="var(--deep)" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}-foot`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="35%" stopColor="var(--shade)" stopOpacity={0} />
          <stop offset="100%" stopColor="var(--shade)" stopOpacity={0.4} />
        </linearGradient>
        {/* Its lower half is already in the water. */}
        <mask id={`${id}-waves`}>
          <circle cx={x} cy={y} r={radius} fill="white" />
          <g fill="none" stroke="black">
            <path d={`M${x - 76} ${y + radius * 0.2}q19-7 38 0t38 0 38 0 38 0`} strokeWidth={3} />
            <path d={`M${x - 76} ${y + radius * 0.46}q19-7 38 0t38 0 38 0 38 0`} strokeWidth={5} />
            <path d={`M${x - 76} ${y + radius * 0.74}q19-7 38 0t38 0 38 0 38 0`} strokeWidth={7} />
          </g>
        </mask>
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill="var(--deep)" />
      {contours(CHARTS[kind]).map((d, i) => (
        <g key={i} style={leaning(i + 1)}>
          <path d={d} transform="translate(-4 8)" fill="var(--shade)" fillOpacity={0.22} />
          <path
            d={d}
            fill={`color-mix(in oklab, var(--shore) ${((i + 1) / DEPTHS) * 90}%, var(--deep))`}
            stroke={`url(#${id}-light)`}
            strokeWidth={1.8}
          />
        </g>
      ))}
      <rect width={WIDTH} height={HEIGHT} fill={`url(#${id}-left)`} />
      <rect width={WIDTH} height={HEIGHT} fill={`url(#${id}-foot)`} />
      <g style={leaning(DEPTHS + 1)}>
        <circle cx={x} cy={y} r={radius} fill={`url(#${id}-sun)`} mask={`url(#${id}-waves)`} />
      </g>
    </svg>
  )
}
