"use client"

import * as React from "react"

import { ContextMeter, type ContextItem } from "@/registry/freeui/ui/context-meter"

const LIMIT = 200_000

// What the agent is working with when the page opens, so its first screen is the same on every load.
const START: ContextItem[] = [
  { id: "system", label: "Agent instructions", kind: "system", tokens: 2_400 },
  { id: "agents", label: "AGENTS.md", kind: "instructions", tokens: 7_800, removable: true },
  {
    id: "brief",
    label: "Launch brief from Lena",
    kind: "instructions",
    tokens: 3_100,
    removable: true,
  },
  { id: "tools", label: "14 tool definitions", kind: "tools", tokens: 11_500 },
  { id: "timeline", label: "timeline.md", kind: "files", tokens: 9_400, removable: true },
  { id: "press", label: "press-release.md", kind: "files", tokens: 12_600, removable: true },
  { id: "metrics", label: "metrics-q1.csv", kind: "files", tokens: 21_300, removable: true },
  { id: "thread", label: "This thread", kind: "messages", tokens: 38_000 },
  {
    id: "earlier",
    label: "Earlier thread with Mateo",
    kind: "messages",
    tokens: 18_500,
    removable: true,
  },
]

// Replies come in as the agent works, and fill the window.
const INCOMING: ContextItem[] = [
  {
    id: "turn-1",
    label: "Draft of the announcement",
    kind: "messages",
    tokens: 9_800,
    removable: true,
  },
  {
    id: "turn-2",
    label: "Calendar for the launch week",
    kind: "messages",
    tokens: 7_400,
    removable: true,
  },
  { id: "turn-3", label: "Feedback from Hana", kind: "messages", tokens: 11_200, removable: true },
  {
    id: "turn-4",
    label: "Second draft of the announcement",
    kind: "messages",
    tokens: 14_600,
    removable: true,
  },
  { id: "turn-5", label: "Changelog entry", kind: "messages", tokens: 16_900, removable: true },
]

/** Milliseconds between replies, and before the first one after the page opens. */
const EVERY = 2600
const HOLD = 6000

export default function ContextMeterDemo() {
  const [items, setItems] = React.useState(START)
  const [at, setAt] = React.useState(0)
  const [opening, setOpening] = React.useState(true)

  React.useEffect(() => {
    const next = INCOMING[at]
    if (!next) return
    const timer = window.setTimeout(
      () => {
        setItems((all) => [...all, next])
        setAt(at + 1)
        setOpening(false)
      },
      opening ? HOLD : EVERY
    )
    return () => window.clearTimeout(timer)
  }, [at, opening])

  function remove(id: string) {
    setItems((all) => all.filter((item) => item.id !== id))
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-end gap-4 px-4 py-16 sm:py-24">
      {/* The compact size, as it sits in an app's header: a ring that opens the breakdown. */}
      <div className="bg-card flex w-full items-center gap-3 rounded-xl border px-4 py-3 shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30">
        <p className="min-w-0 flex-1 truncate text-sm font-medium">March launch</p>
        <ContextMeter size="sm" limit={LIMIT} items={items} onRemove={remove} />
      </div>

      <ContextMeter limit={LIMIT} items={items} onRemove={remove} title="Context window" />

      <button
        type="button"
        onClick={() => {
          setItems(START)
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
        Start over
      </button>
    </div>
  )
}
