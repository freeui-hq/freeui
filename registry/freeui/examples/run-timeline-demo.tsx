"use client"

import * as React from "react"

import { RunTimeline, type RunSpan, type RunSpanKind } from "@/registry/freeui/blocks/run-timeline"

// A scripted run. In an app the spans come from your agent's traces, with their real times.
type Scripted = {
  id: string
  label: string
  kind: RunSpanKind
  /** Milliseconds from the start of the run. */
  start: number
  /** How long it takes. */
  ms: number
  parentId?: string
  detail?: string
  /** It ends badly, which is where the run stops. */
  fails?: boolean
}

const SCRIPT: Scripted[] = [
  {
    id: "plan",
    label: "Plan the launch",
    kind: "model",
    start: 0,
    ms: 1800,
    detail: "Five steps, with the announcement last so a person sees it before it goes out.",
  },
  {
    id: "calendar",
    label: "calendar.freeBusy",
    kind: "tool",
    start: 1800,
    ms: 1500,
    detail: "Everyone is in the week of March 9, except Mateo on Wednesday afternoon.",
  },
  {
    id: "research",
    label: "Research agent",
    kind: "agent",
    start: 3400,
    ms: 6200,
    detail: "Read what went out for 3.1 and what customers asked about afterwards.",
  },
  {
    id: "research-read",
    label: "docs.search",
    kind: "tool",
    start: 3600,
    ms: 1100,
    parentId: "research",
  },
  {
    id: "research-think",
    label: "Summarize the 3.1 launch",
    kind: "model",
    start: 4800,
    ms: 2600,
    parentId: "research",
    detail: "The timeline post did the work last time; the feature list went unread.",
  },
  {
    id: "research-notes",
    label: "notes.write",
    kind: "tool",
    start: 7500,
    ms: 2000,
    parentId: "research",
  },
  {
    id: "approve",
    label: "Waiting for Lena",
    kind: "wait",
    start: 9800,
    ms: 3400,
    detail: "The plan needs her yes before anything is written to the timeline.",
  },
  { id: "timeline", label: "kite.timeline.write", kind: "tool", start: 13200, ms: 900 },
  {
    id: "draft",
    label: "Write the announcement",
    kind: "model",
    start: 14100,
    ms: 2800,
    detail: "One email for customers and one line for the changelog.",
  },
  {
    id: "send",
    label: "email.send",
    kind: "tool",
    start: 16900,
    ms: 1000,
    fails: true,
    detail:
      "The mail service refused the batch: the launch list is still importing. Nothing was sent.",
  },
]

const END = Math.max(...SCRIPT.map(({ start, ms }) => start + ms))

// The page opens in the middle of the run and holds there, so its first screen is the same on every load.
const OPENING = 7400
const HOLD = 5000
/** Milliseconds of the run per tick, and how often a tick comes. */
const STEP = 160
const TICK = 80

function spansOf(clock: number): RunSpan[] {
  return SCRIPT.map(({ id, label, kind, start, ms, parentId, detail, fails }) => {
    if (clock <= start) return { id, label, kind, start, parentId, status: "pending" }
    if (clock < start + ms) {
      return {
        id,
        label,
        kind,
        start,
        parentId,
        detail,
        status: kind === "wait" ? "waiting" : "running",
      }
    }
    return {
      id,
      label,
      kind,
      start,
      end: start + ms,
      parentId,
      detail,
      status: fails ? "failed" : "done",
    }
  })
}

export default function RunTimelineDemo() {
  const [clock, setClock] = React.useState(OPENING)
  const spans = React.useMemo(() => spansOf(clock), [clock])

  React.useEffect(() => {
    if (clock >= END) return
    const timer = window.setTimeout(
      () => setClock((at) => Math.min(END, at + STEP)),
      clock === OPENING ? HOLD : TICK
    )
    return () => window.clearTimeout(timer)
  }, [clock])

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-end gap-4 px-4 py-16 sm:py-24">
      <RunTimeline
        title={clock >= END ? "Run stopped after email.send" : "Planning the March launch"}
        spans={spans}
        now={clock}
        defaultSelected="research-think"
      />
      <button
        type="button"
        onClick={() => setClock(0)}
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
  )
}
