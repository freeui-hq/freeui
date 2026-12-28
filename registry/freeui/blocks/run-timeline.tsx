"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"
import { StatusBadge, type StatusTone } from "@/registry/freeui/ui/status-badge"

export type RunSpanStatus = "pending" | "running" | "done" | "failed" | "waiting"

/** What did the work: the model itself, a tool, a sub-agent, or time spent waiting on someone. */
export type RunSpanKind = "model" | "tool" | "agent" | "wait"

export type RunSpan = {
  id: string
  /** What it did, in a few words. */
  label: string
  kind?: RunSpanKind
  /** Milliseconds from the start of the run. */
  start: number
  /** Milliseconds from the start of the run. Left out while it is still going. */
  end?: number
  status: RunSpanStatus
  /** The span this one happened inside, which it is indented under. */
  parentId?: string
  /** What it found or why it failed, shown when the row is chosen. */
  detail?: string
}

export interface RunTimelineProps extends Omit<
  React.ComponentProps<"section">,
  "title" | "children" | "onSelect"
> {
  /** Every span of the run. Order within a parent is kept as given. */
  spans: RunSpan[]
  /** Milliseconds since the run began, which ends an open bar. Tick it while anything runs. */
  now?: number
  /** Heading over the chart. */
  title?: string
  /** The span whose detail shows. Controlled: pass onSelect with it. */
  selected?: string | null
  /** The span to begin with, when the block keeps the choice itself. */
  defaultSelected?: string
  /** Called with the id of the span that was chosen. */
  onSelect?: (id: string) => void
}

const EASE = [0.22, 1, 0.36, 1] as const

const STATUS: Record<RunSpanStatus, { word: string; tone: StatusTone }> = {
  pending: { word: "Not started", tone: "neutral" },
  running: { word: "Running", tone: "info" },
  done: { word: "Done", tone: "success" },
  failed: { word: "Failed", tone: "danger" },
  waiting: { word: "Waiting on a person", tone: "warning" },
}

// shadcn's tokens have no caution and no good, so they are the theme's red, turned, as Status Badge does.
const TONE: Record<RunSpanStatus, string> = {
  pending: "var(--muted-foreground)",
  running: "var(--primary)",
  done: "var(--primary)",
  failed: "var(--destructive)",
  waiting: "var(--warning, oklch(from var(--destructive) calc(l + 0.1) calc(c * 0.8) 75))",
}

// Short, because they also name the filter, which has to fit across a phone.
const KIND: Record<RunSpanKind, string> = {
  model: "Model",
  tool: "Tool",
  agent: "Agent",
  wait: "Wait",
}

/** Round steps for the axis, in milliseconds. */
const STEPS = [
  1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000, 300000,
  600000, 1800000, 3600000,
]

/** The round times along an axis of this length, six at most. */
function ticksOf(length: number) {
  const hours = Math.ceil(length / 5 / 3600000) * 3600000
  const step = STEPS.find((each) => each >= length / 5) ?? hours
  return Array.from({ length: Math.floor(length / step) + 1 }, (_, index) => index * step)
}

/** Whether the span is still going, so its bar has no end of its own yet. */
const isLive = (span: RunSpan) => span.end === undefined && span.status !== "pending"

/** Where the bar stops: its end, or where the run is now while it is still going. */
const endOf = (span: RunSpan, at: number) => span.end ?? (isLive(span) ? at : span.start)

/** Milliseconds as people read them: 340ms, 2.4s, 1m 04s. */
function format(ms: number) {
  if (ms < 1000) return `${Math.round(ms)}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(ms < 10000 ? 1 : 0)}s`
  const minutes = Math.floor(ms / 60000)
  return `${minutes}m ${String(Math.round((ms % 60000) / 1000)).padStart(2, "0")}s`
}

/** A time on the axis, which is always round: 0, 500ms, 5s, 2m. */
const formatTick = (ms: number) =>
  ms === 0 ? "0" : format(ms).replace(/\.0s$/, "s").replace(/ 00s$/, "")

/** The small shapes of Status Badge, so a row never rests on the colour of its bar alone. */
const MARKS: Record<RunSpanStatus, React.ReactNode> = {
  pending: <circle cx="6" cy="6" r="3.25" strokeWidth={1.5} />,
  running: <circle cx="6" cy="6" r="4" fill="currentColor" stroke="none" />,
  done: <path d="m2.5 6.5 2.5 2.5 4.5-5.5" strokeWidth={1.75} />,
  failed: <path d="m3 3 6 6M9 3 3 9" strokeWidth={1.75} />,
  waiting: <path d="M6 2 10.75 10H1.25Z" fill="currentColor" strokeWidth={1.25} />,
}

function Mark({ status }: { status: RunSpanStatus }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn(
        "size-3 shrink-0 text-(--tone)",
        status === "running" && "animate-pulse motion-reduce:animate-none"
      )}
    >
      {MARKS[status]}
    </svg>
  )
}

/** A span with where it sits in the tree, ready to draw. */
type Row = { span: RunSpan; depth: number }

function rowsOf(spans: RunSpan[]): Row[] {
  const known = new Set(spans.map((span) => span.id))
  const rows: Row[] = []
  const walk = (parent: string | undefined, depth: number) => {
    for (const span of spans) {
      const under = span.parentId && known.has(span.parentId) ? span.parentId : undefined
      if (under !== parent) continue
      rows.push({ span, depth })
      walk(span.id, depth + 1)
    }
  }
  walk(undefined, 0)
  // A span whose parent is itself, or a loop of them, would be left out; put it at the end.
  if (rows.length < spans.length) {
    const placed = new Set(rows.map(({ span }) => span.id))
    for (const span of spans) if (!placed.has(span.id)) rows.push({ span, depth: 0 })
  }
  return rows
}

/**
 * A waterfall of one run: every model call, tool call, sub-agent and wait as a bar on a shared
 * time axis, nested under the span it happened inside. Choose a row to read what it did, and
 * filter by kind. A span that is still going has an open bar that grows with now.
 */
export function RunTimeline({
  spans,
  now,
  title = "This run",
  selected: selectedProp,
  defaultSelected,
  onSelect,
  className,
  ...props
}: RunTimelineProps) {
  const uid = React.useId()
  const reduce = useReducedMotion() ?? false
  const [internal, setInternal] = React.useState<string | null>(defaultSelected ?? null)
  const selected = selectedProp === undefined ? internal : selectedProp
  const [kind, setKind] = React.useState("all")

  const rows = React.useMemo(() => rowsOf(spans), [spans])
  // How far the run has got, which is what the header counts.
  const elapsed = Math.max(
    now ?? 0,
    ...spans.flatMap((span) => (span.end === undefined ? [] : [span.end])),
    0
  )
  // The axis reaches past that for a span that is planned but has not begun.
  const runEnd = Math.max(elapsed, ...spans.map((span) => span.start), 0)
  // Nothing has taken any time yet, and a bar of the whole width would be a lie.
  const length = runEnd || 1
  const ticks = ticksOf(length)

  const slowest = spans.reduce<{ span: RunSpan; took: number } | null>((worst, span) => {
    const took = endOf(span, elapsed) - span.start
    return !worst || took > worst.took ? { span, took } : worst
  }, null)

  const kinds = (["model", "tool", "agent", "wait"] as const).filter((each) =>
    spans.some((span) => span.kind === each)
  )
  const shown = rows.filter(({ span }) => kind === "all" || span.kind === kind)
  const open = spans.find((span) => span.id === selected)

  function choose(span: RunSpan) {
    if (selectedProp === undefined) setInternal(span.id)
    onSelect?.(span.id)
  }

  return (
    <section
      data-slot="run-timeline"
      aria-labelledby={`${uid}title`}
      className={cn(
        "bg-card text-card-foreground @container w-full rounded-2xl border shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-5 pt-5 pb-4">
        <div className="min-w-0 flex-1 basis-48">
          <h2 id={`${uid}title`} className="font-semibold tracking-tight text-pretty">
            {title}
          </h2>
          <p className="text-muted-foreground mt-0.5 text-sm tabular-nums">
            {format(elapsed)} · {spans.length} {spans.length === 1 ? "span" : "spans"}
            {slowest ? (
              <span className="text-muted-foreground/80">
                {" "}
                · slowest {slowest.span.label}, {format(slowest.took)}
              </span>
            ) : null}
          </p>
        </div>
        {kinds.length > 1 ? (
          // Every kind at once is wider than a phone, so the row scrolls rather than the page.
          <div className="max-w-full overflow-x-auto overscroll-x-contain py-1">
            <SegmentedControl
              size="sm"
              aria-label="Show spans of one kind"
              value={kind}
              onValueChange={setKind}
              options={[
                { value: "all", label: "All" },
                ...kinds.map((each) => ({ value: each, label: KIND[each] })),
              ]}
            />
          </div>
        ) : null}
      </header>

      <div className="border-t px-3 pt-3 pb-2">
        {/* The axis, over the same track the bars sit in. */}
        <div className="flex items-end pb-1.5">
          <span aria-hidden className="w-24 shrink-0 @md:w-40" />
          <div className="text-muted-foreground relative h-4 flex-1 text-[0.625rem] leading-4 tabular-nums">
            {ticks.map((at, index) =>
              // A label starts at its line, so one too near the end would run off it.
              at / length > 0.9 ? null : (
                <span
                  key={at}
                  className={cn("absolute", index % 2 === 1 && "@max-md:hidden")}
                  style={{ insetInlineStart: `${(at / length) * 100}%` }}
                >
                  {formatTick(at)}
                </span>
              )
            )}
          </div>
          <span aria-hidden className="shrink-0 @md:w-16" />
        </div>

        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 start-24 end-0 @md:start-40 @md:end-16"
          >
            {ticks.map((at) => (
              <span
                key={at}
                className="bg-border/70 absolute inset-y-0 w-px"
                style={{ insetInlineStart: `min(${(at / length) * 100}%, 100% - 1px)` }}
              />
            ))}
          </div>

          <ul className="relative">
            {shown.map(({ span, depth }, index) => {
              const { id, label, status, start, detail } = span
              const took = Math.max(0, endOf(span, elapsed) - start)
              const live = isLive(span)
              const left = Math.min(100, (start / length) * 100)
              const width = Math.max(0, Math.min(100 - left, (took / length) * 100))
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-current={id === selected || undefined}
                    aria-controls={`${uid}detail`}
                    onClick={() => choose(span)}
                    style={{ "--tone": TONE[status] } as React.CSSProperties}
                    className={cn(
                      "flex w-full items-stretch rounded-md text-start transition-colors",
                      "focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px] focus-visible:ring-inset",
                      id === selected ? "bg-accent text-accent-foreground" : "hover:bg-muted/60"
                    )}
                  >
                    <span
                      className="flex w-24 shrink-0 items-center gap-1.5 py-1.5 pe-2 @md:w-40"
                      style={{ paddingInlineStart: 6 + depth * 10 }}
                    >
                      <Mark status={status} />
                      <span className="min-w-0 flex-1 truncate text-xs leading-5">{label}</span>
                    </span>
                    <span className="relative min-w-0 flex-1 py-1.5">
                      <motion.span
                        aria-hidden
                        className={cn(
                          "absolute top-1/2 block h-2 origin-left rounded-full bg-(--tone)",
                          status === "pending" && "opacity-25",
                          live && "rounded-e-none opacity-80"
                        )}
                        style={{
                          insetInlineStart: `min(${left}%, 100% - 3px)`,
                          width: `${width}%`,
                          minWidth: 3,
                        }}
                        initial={{ scaleX: 0, y: "-50%" }}
                        animate={{ scaleX: 1, y: "-50%" }}
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { duration: 0.5, ease: EASE, delay: Math.min(index * 0.03, 0.3) }
                        }
                      />
                    </span>
                    <span
                      aria-hidden
                      className="text-muted-foreground hidden shrink-0 py-1.5 ps-2 pe-2 text-end text-[0.625rem] leading-5 tabular-nums @md:block @md:w-16"
                    >
                      {status === "pending" ? "" : `${format(took)}${live ? "…" : ""}`}
                    </span>
                    <span className="sr-only">
                      {span.kind ? `${KIND[span.kind]}. ` : ""}
                      {STATUS[status].word}. {format(took)}, from {format(start)}.
                      {detail ? ` ${detail}` : ""}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {shown.length === 0 ? (
          <p className="text-muted-foreground px-1.5 py-3 text-sm">Nothing of that kind ran.</p>
        ) : null}
      </div>

      <motion.div
        id={`${uid}detail`}
        inert={!open}
        initial={false}
        animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
        transition={
          reduce
            ? { duration: 0 }
            : {
                height: { duration: 0.4, ease: EASE },
                opacity: { duration: 0.25, ease: EASE, delay: open ? 0.05 : 0 },
              }
        }
        className="overflow-hidden"
      >
        {open ? (
          <div className="mx-2 mb-2 flex flex-col gap-2 rounded-xl bg-muted/60 dark:bg-background/50 p-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <h3 className="text-sm font-medium text-pretty [overflow-wrap:anywhere]">
                {open.label}
              </h3>
              <StatusBadge tone={STATUS[open.status].tone} size="sm">
                {STATUS[open.status].word}
              </StatusBadge>
            </div>
            <p className="text-muted-foreground text-xs tabular-nums">
              {open.kind ? <span>{KIND[open.kind]} · </span> : null}
              {open.status === "pending"
                ? `starts at ${format(open.start)}`
                : `${format(open.start)} to ${open.end === undefined ? "now" : format(open.end)} · ${format(
                    Math.max(0, endOf(open, elapsed) - open.start)
                  )}`}
            </p>
            {open.detail ? (
              <p className="text-muted-foreground text-sm text-pretty [overflow-wrap:anywhere]">
                {open.detail}
              </p>
            ) : null}
          </div>
        ) : null}
      </motion.div>
    </section>
  )
}
