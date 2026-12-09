import { PortfolioPerformance, type AssetClass } from "@/registry/freeui/blocks/portfolio-performance"
import type { TimePoint } from "@/registry/freeui/ui/area-chart"

const DAY = 86_400_000

// Where a Halcyon portfolio stood on a few dates: a climb through the winter, a 14% dip in March
// and April, a recovery through the summer and a small loss in the last week. The last value is
// the allocation's total, to the dollar.
const ANCHORS: [string, number][] = [
  ["2025-11-05", 46850],
  ["2025-12-09", 48200],
  ["2026-01-15", 50400],
  ["2026-02-18", 52600],
  ["2026-03-10", 49100],
  ["2026-04-07", 45300],
  ["2026-05-12", 48900],
  ["2026-06-16", 51700],
  ["2026-07-21", 53200],
  ["2026-08-18", 52400],
  ["2026-09-09", 54100],
  ["2026-10-14", 55600],
  ["2026-11-09", 55900],
  ["2026-11-25", 57500],
  ["2026-12-02", 57650],
  ["2026-12-09", 57083.18],
]

/** A seeded random number generator, so the server and every browser draw the same days. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A close for every weekday from the first anchor to the last, with small daily moves between them. */
function weekdayCloses() {
  const random = seeded(20261209)
  const closes: TimePoint[] = []
  let wobble = 0
  for (let a = 1; a < ANCHORS.length; a++) {
    const [fromDate, from] = ANCHORS[a - 1]!
    const [toDate, to] = ANCHORS[a]!
    const start = Date.parse(fromDate)
    const end = Date.parse(toDate)
    for (let time = start; time < end; time += DAY) {
      const weekday = new Date(time).getUTCDay()
      if (weekday === 0 || weekday === 6) continue
      wobble = wobble * 0.8 + (random() - 0.5) * 0.012
      const trend = from + ((to - from) * (time - start)) / (end - start)
      closes.push({
        date: new Date(time).toISOString().slice(0, 10),
        value: Math.round(trend * (1 + wobble) * 100) / 100,
      })
    }
  }
  const [date, value] = ANCHORS.at(-1)!
  closes.push({ date, value })
  return closes
}

const HISTORY = weekdayCloses()

// The same portfolio by asset class today: six stocks, a bond fund, a real estate fund and cash.
const ALLOCATION: AssetClass[] = [
  { id: "stocks", label: "Stocks", value: 37556 },
  { id: "bonds", label: "Bonds", value: 10818 },
  { id: "real-estate", label: "Real estate", value: 4909 },
  { id: "cash", label: "Cash", value: 3800 },
]

export default function PortfolioPerformanceDemo() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-8">
      <PortfolioPerformance history={HISTORY} allocation={ALLOCATION} />
    </div>
  )
}
