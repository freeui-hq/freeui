"use client"

import * as React from "react"

import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { UsageMeter, type UsageSlice } from "@/registry/freeui/ui/usage-meter"

// A scripted month. In an app the charges come from your billing or usage events.
type Charge = { model: string; cost: number; tokens: number }

const CHARGES: Charge[] = [
  { model: "Kite Flash", cost: 2.4, tokens: 182_000 },
  { model: "Kite Pro", cost: 6.1, tokens: 96_000 },
  { model: "Kite Flash", cost: 1.8, tokens: 141_000 },
  { model: "Kite Vision", cost: 3.2, tokens: 24_000 },
  { model: "Kite Pro", cost: 5.4, tokens: 84_000 },
  { model: "Kite Flash", cost: 2.2, tokens: 168_000 },
  { model: "Kite Pro", cost: 7.3, tokens: 112_000 },
  { model: "Kite Vision", cost: 2.6, tokens: 19_000 },
  { model: "Kite Pro", cost: 6.8, tokens: 104_000 },
  { model: "Kite Flash", cost: 3.1, tokens: 236_000 },
]

const BUDGET = 40
/** What earlier months cost, oldest first. */
const HISTORY = [21.4, 26.8, 24.1, 31.2, 29.6, 36.5]
/** Charges already in when the page opens, so its first screen is the same on every load. */
const OPENING = 4
/** Milliseconds between charges, and before the first one after the page opens. */
const EVERY = 2200
const HOLD = 6000

/** The charges so far, summed by model in the order each model first appears. */
function spendOf(count: number) {
  const slices: UsageSlice[] = []
  let cost = 0
  let tokens = 0
  for (const charge of CHARGES.slice(0, count)) {
    const found = slices.find((slice) => slice.label === charge.model)
    if (found) {
      found.cost += charge.cost
      found.tokens = (found.tokens ?? 0) + charge.tokens
    } else {
      slices.push({ label: charge.model, cost: charge.cost, tokens: charge.tokens })
    }
    cost += charge.cost
    tokens += charge.tokens
  }
  // Floating point adds a trail of digits to money.
  return { cost: Math.round(cost * 100) / 100, tokens, slices }
}

export default function UsageMeterDemo() {
  const [at, setAt] = React.useState(OPENING)
  const [variant, setVariant] = React.useState<"bar" | "ticks">("bar")
  const [opening, setOpening] = React.useState(true)
  const { cost, tokens, slices } = React.useMemo(() => spendOf(at), [at])

  React.useEffect(() => {
    if (at >= CHARGES.length) return
    const timer = window.setTimeout(
      () => {
        setAt(at + 1)
        setOpening(false)
      },
      opening ? HOLD : EVERY
    )
    return () => window.clearTimeout(timer)
  }, [at, opening])

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-end gap-4 px-4 py-16 sm:py-24">
      {/* The compact size, as it sits in an app's header. */}
      <div className="bg-card flex w-full items-center gap-4 rounded-xl border px-4 py-3 shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
        <p className="min-w-0 flex-1 truncate text-sm font-medium">March launch</p>
        <UsageMeter size="sm" title="Spend" cost={cost} budget={BUDGET} variant={variant} className="w-40" />
      </div>

      <UsageMeter
        cost={cost}
        budget={BUDGET}
        tokens={tokens}
        title="Agent spend"
        period="March"
        breakdown={slices}
        history={HISTORY}
        variant={variant}
      />

      <div className="flex w-full items-center justify-between gap-4">
        <SegmentedControl
          aria-label="Style of the bars"
          size="sm"
          value={variant}
          onValueChange={(value) => setVariant(value as "bar" | "ticks")}
          options={[
            { value: "bar", label: "Bar" },
            { value: "ticks", label: "Ticks" },
          ]}
        />
        <button
          type="button"
          onClick={() => {
            setAt(0)
            setOpening(false)
          }}
          className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium shadow-xs transition-colors outline-none focus-visible:ring-[3px]"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className="text-muted-foreground size-3.5">
            <path
              d="M2 8a6 6 0 1 0 1.76-4.24L2 5.33M2 2v3.33h3.33"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Replay
        </button>
      </div>
    </div>
  )
}
