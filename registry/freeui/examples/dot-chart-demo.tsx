"use client"

import * as React from "react"

import { DotChart } from "@/registry/freeui/ui/dot-chart"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

// A year of a Halcyon business account: weekly balances from sales, payroll and rent.
const WEEKS = [
  182, 186, 179, 188, 196, 191, 199, 207, 201, 212, 219, 214, 222, 231, 226, 218, 229, 238, 246, 240,
  251, 259, 254, 263, 258, 249, 261, 270, 278, 271, 283, 291, 286, 279, 290, 301, 309, 303, 314, 308,
  319, 327, 322, 334, 341, 335, 347, 356, 349, 361, 372, 384,
]
const DAY = 86_400_000
const END = Date.UTC(2026, 11, 28)
const iso = (time: number) => new Date(time).toISOString().slice(0, 10)

const YEAR = WEEKS.map((k, i) => ({
  date: iso(END - (WEEKS.length - 1 - i) * 7 * DAY),
  value: k * 1000 + ((i * 367) % 900),
}))

// The last 30 days, day by day: sales come in, and payroll goes out on the 15th.
const DAYS = [
  349, 351, 354, 353, 356, 359, 361, 360, 363, 366, 368, 371, 370, 373, 376, 379, 381, 358, 361, 362,
  365, 364, 367, 370, 372, 374, 377, 379, 382, 384,
]
const MONTH = DAYS.map((k, i) => ({
  date: iso(END - (DAYS.length - 1 - i) * DAY),
  value: i === DAYS.length - 1 ? YEAR.at(-1)!.value : k * 1000 + ((i * 283) % 900),
}))

const RANGES = {
  "1M": { points: MONTH, words: "in 30 days" },
  "3M": { points: YEAR.slice(-13), words: "in 3 months" },
  "1Y": { points: YEAR, words: "in a year" },
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

export default function DotChartDemo() {
  const [range, setRange] = React.useState<keyof typeof RANGES>("1Y")
  const { points, words } = RANGES[range]
  const now = points.at(-1)!.value
  const change = now - points[0]!.value

  return (
    <section className="w-full max-w-2xl rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-sm text-muted-foreground">Total cash</h2>
          <p suppressHydrationWarning className="mt-1 text-3xl font-medium tracking-tight tabular-nums">{money.format(now)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            <span suppressHydrationWarning className="font-medium text-foreground tabular-nums">
              {`+${money.format(change)}`}
            </span> {words}
          </p>
        </div>
        <SegmentedControl
          aria-label="Period"
          size="sm"
          value={range}
          onValueChange={(value) => setRange(value as keyof typeof RANGES)}
          options={Object.keys(RANGES).map((value) => ({ value, label: value }))}
        />
      </div>
      <DotChart label={`Total cash ${words}`} points={points} />
    </section>
  )
}
