import { cents } from "./money"

/*
 * The layout of the streams on the reports page: a Sankey diagram, with what came in on the left
 * and what it became on the right. A stream is as thick as its amount. They run together in the
 * middle and part again. Only exact arithmetic, so the server and every browser draw the same one.
 */

/** Something money came from, or went to, and what the transactions it is made of have in common. */
export type Flow = { id: string; label: string; amount: number; of?: { category: string; name?: string } }

export type Stream = Flow & {
  /** Where the middle of its outer end is, in px from the top. */
  y: number
  thickness: number
  /** Its outline, as an SVG path. */
  shape: string
  /** The line along its top and, on the left, those of the streams it runs on into. */
  surfaces: string[]
  /** Fainter lines at depths under each surface, as on a sea chart. A wider stream has more. */
  contours: string[]
}

export type Basin = {
  width: number
  height: number
  /** How much of the height the streams leave to the water between them and around them. */
  clear: number
  /** How far from the left the streams run together. */
  meet: number
  sources: Bank
  uses: Bank
}

/** One side: the least height a stream's label needs there, and the space between two. */
type Bank = { room: number; gap: number }

/** A basin for so many streams. A few would stand in all of it like a wall, so theirs is not as high, and they leave some of it clear. */
export function basinFor(streams: number, full: Basin): Basin {
  const filled = Math.min(full.height, Math.max(96, 66 * streams))
  const height = Math.min(full.height, filled + 100)
  return { ...full, height, clear: height - filled }
}

const round = (n: number) => Math.round(n * 100) / 100
const total = (values: number[]) => values.reduce((all, value) => all + value, 0)

/** The most px a unit of money can take, when every flow also gets room for its label. */
function scaleOf(flows: Flow[], height: number, { room, gap }: Bank) {
  const amounts = flows.map((flow) => flow.amount).sort((a, b) => a - b)
  const space = height - gap * (amounts.length - 1)
  let rest = total(amounts)
  // From the smallest up: a flow too thin for its label takes `room`, and the others share what is left.
  for (const [i, amount] of amounts.entries()) {
    const scale = (space - room * i) / rest
    if (amount * scale >= room || i === amounts.length - 1) return Math.max(0, scale)
    rest -= amount
  }
  return 0
}

/** A flow with its thickness, and where its top is at its outer end and where the streams meet. */
type Placed = { flow: Flow; thickness: number; outer: number; inner: number }

function place(flows: Flow[], scale: number, { height, clear }: Basin, bank: Bank): Placed[] {
  const thicknesses = flows.map((flow) => flow.amount * scale)
  const slots = thicknesses.map((thickness) => Math.max(bank.room, thickness))
  // What is left clear goes over, under and between them alike, and they meet a little lower.
  const gap = bank.gap + clear / (slots.length + 1)
  let slot = (height - total(slots) - gap * (slots.length - 1)) / 2
  let inner = (height + clear / 4 - total(thicknesses)) / 2
  return flows.map((flow, i) => {
    const thickness = thicknesses[i]!
    const placed = { flow, thickness, outer: slot + (slots[i]! - thickness) / 2, inner }
    slot += slots[i]! + gap
    inner += thickness
    return placed
  })
}

/** The rest of a curve from one point to another that leaves and arrives level. */
function bend(x1: number, y1: number, x2: number, y2: number) {
  const middle = round((x1 + x2) / 2)
  return `C${middle},${round(y1)} ${middle},${round(y2)} ${round(x2)},${round(y2)}`
}

/** Draws a stream from x1, y1 to x2, y2, which are its top, with lines at depths below that. */
function draw(
  { flow, thickness, outer }: Placed,
  [x1, y1, x2, y2]: [number, number, number, number],
  depths: { surfaces: number[]; contours: number[] }
): Stream {
  const line = (depth: number) => `M${round(x1)},${round(y1 + depth)}${bend(x1, y1 + depth, x2, y2 + depth)}`
  const bottom = `L${round(x2)},${round(y2 + thickness)}${bend(x2, y2 + thickness, x1, y1 + thickness)}`
  return {
    ...flow,
    y: round(outer + thickness / 2),
    thickness: round(thickness),
    shape: `${line(0)}${bottom}Z`,
    surfaces: depths.surfaces.map(line),
    contours: depths.contours.map(line),
  }
}

/** The depths of the contours in a stream this thick, wider apart as they go down: 14, 32, 54, 80. */
function contoursIn(thickness: number) {
  const depths: number[] = []
  for (let n = 1; 2 * n * (n + 6) < thickness - 6; n++) depths.push(2 * n * (n + 6))
  return depths
}

/** Lays out the streams. The two sides should come to the same amount, as they meet in the middle. */
export function layStreams(sources: Flow[], uses: Flow[], basin: Basin): { sources: Stream[]; uses: Stream[] } {
  if (!sources.length || !uses.length) return { sources: [], uses: [] }
  const { width, meet } = basin
  const filled = basin.height - basin.clear
  const scale = Math.min(scaleOf(sources, filled, basin.sources), scaleOf(uses, filled, basin.uses))
  const left = place(sources, scale, basin, basin.sources)
  const right = place(uses, scale, basin, basin.uses)

  // A line on one side carries on into the other, so the two read as one river.
  const inside = (stream: Placed, lines: number[]) =>
    lines.map((y) => y - stream.inner).filter((depth) => depth > 1 && depth < stream.thickness - 1)
  const tops = (streams: Placed[]) => streams.map((stream) => stream.inner)
  const depths = right.flatMap((use) => contoursIn(use.thickness).map((depth) => use.inner + depth))
  return {
    sources: left.map((source) =>
      draw(source, [0, source.outer, meet, source.inner], {
        surfaces: [0, ...inside(source, tops(right))],
        contours: inside(source, depths),
      })
    ),
    uses: right.map((use) =>
      draw(use, [meet, use.inner, width, use.outer], {
        surfaces: [0],
        contours: [...contoursIn(use.thickness), ...inside(use, tops(left))],
      })
    ),
  }
}

/** At most so many flows: the first of them, and the rest added together under a name of their own. */
export function fold(flows: Flow[], most: number, rest: string): Flow[] {
  if (flows.length <= most) return flows
  const tail = flows.slice(most - 1).map((flow) => flow.amount)
  return [...flows.slice(0, most - 1), { id: rest, label: rest, amount: cents(total(tail)) }]
}
