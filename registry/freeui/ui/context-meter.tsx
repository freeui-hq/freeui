"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { AnimatedPopover } from "@/registry/freeui/ui/animated-popover"
import { StatusBadge } from "@/registry/freeui/ui/status-badge"

/** What a kind of content is called, and the order the window is filled in. */
export const contextKinds = [
  "system",
  "instructions",
  "tools",
  "files",
  "messages",
  "other",
] as const

export type ContextKind = (typeof contextKinds)[number]

/** One thing in the model's context window. */
export type ContextItem = {
  /** Stable and unique, so a row keeps its place as others are taken out. */
  id: string
  /** Such as "AGENTS.md" or "Thread with Lena". */
  label: string
  kind: ContextKind
  /** How many tokens it takes up. */
  tokens: number
  /** Whether it can be taken out, which needs onRemove as well. */
  removable?: boolean
}

/** How full the window is: with room, nearly full, or past the limit. */
export type ContextLevel = "fine" | "warn" | "over"

export interface ContextMeterProps extends Omit<
  React.ComponentProps<"section">,
  "title" | "children"
> {
  /** The size of the model's context window, in tokens. */
  limit: number
  /** Everything in the window. Rows are grouped by kind, in the order of contextKinds. */
  items: ContextItem[]
  /** Called with the id when a removable item's button is pressed. Take the item out of items. */
  onRemove?: (id: string) => void
  /** The share of the window at which the tone turns to a warning. */
  warnAt?: number
  /** "sm" is a ring and a line that open the breakdown in a popover. */
  size?: "sm" | "md"
  /** Heading of the card, which also names the meter. */
  title?: string
  /** Locale of every number. */
  locale?: string
}

const KIND_LABELS: Record<ContextKind, string> = {
  system: "System",
  instructions: "Instructions",
  tools: "Tools",
  files: "Files",
  messages: "Messages",
  other: "Other",
}

// status-badge's colours: shadcn's tokens have no caution, so warnings are the theme's red, turned.
// A theme with an amber of its own names it --warning.
const WARNING = "var(--warning, oklch(from var(--destructive) calc(l + 0.1) calc(c * 0.8) 75))"

// Mixed toward the foreground, so small text keeps 4.5:1 on the card in light and dark themes.
const WARNING_TEXT = "text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]"

// Forced colours drop backgrounds, so a border shows the whole window there.
const FORCED_TRACK = "forced-colors:border forced-colors:border-[CanvasText]"

// --chart-1 to --chart-5 where the theme has them, then a colour built from tokens every shadcn/ui
// theme defines. Six kinds, so the sixth is a shade of the first.
const KIND_COLORS: Record<ContextKind, string> = {
  system: "var(--chart-1, var(--primary))",
  instructions: "var(--chart-2, var(--muted-foreground))",
  tools: "var(--chart-3, color-mix(in srgb, var(--primary) 50%, var(--foreground)))",
  files: "var(--chart-4, color-mix(in srgb, var(--muted-foreground) 45%, var(--foreground)))",
  messages: "var(--chart-5, color-mix(in srgb, var(--primary) 45%, var(--muted-foreground)))",
  other: "color-mix(in srgb, var(--muted-foreground) 55%, var(--card))",
}

const EASE = [0.22, 1, 0.36, 1] as const
const BAR_MOTION =
  "transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"

const round = (n: number) => Math.round(n * 100) / 100
const atLeast = (n: number) => (Number.isFinite(n) ? Math.max(0, n) : 0)

function WarningIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 shrink-0">
      <path
        d="M8 2.25 14.5 13.5h-13Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path d="M8 6.5v3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
      <circle cx="8" cy="11.6" r="0.85" fill="currentColor" />
    </svg>
  )
}

/** How full the window is, as a ring, for the compact size. */
function Ring({ share, level }: { share: number; level: ContextLevel }) {
  const r = 7
  const circumference = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden className="size-4.5 shrink-0 -rotate-90">
      <circle cx="9" cy="9" r={r} stroke="var(--muted)" strokeWidth={3.5} />
      <circle
        cx="9"
        cy="9"
        r={r}
        stroke={level === "fine" ? "var(--primary)" : WARNING}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeDasharray={round(circumference)}
        strokeDashoffset={round(circumference * (1 - Math.min(share, 1)))}
        className="transition-[stroke-dashoffset,stroke] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      />
    </svg>
  )
}

/**
 * What fills a model's context window: a bar split by kind, how full it is as a percentage, and the
 * list of what is in it grouped by kind, where anything removable can be taken out. The tone turns
 * near the limit and again past it, in words as well as colour.
 */
export function ContextMeter({
  limit,
  items,
  onRemove,
  warnAt = 0.85,
  size = "md",
  title = "Context",
  locale = "en-US",
  className,
  ref,
  ...props
}: ContextMeterProps) {
  const id = React.useId()
  const headingId = `${id}-heading`
  const reduce = useReducedMotion() ?? false
  const root = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(ref, () => root.current!)
  // Where in the list the button that was pressed sat, so focus can land on the row that took its place.
  const removedAt = React.useRef<number | null>(null)

  const cap = atLeast(limit)
  const rows = items.map((item) => ({ ...item, tokens: atLeast(item.tokens) }))
  const used = rows.reduce((sum, row) => sum + row.tokens, 0)
  const share = cap > 0 ? used / cap : 0
  const warn = Math.min(Math.max(warnAt, 0), 1)
  const level: ContextLevel = cap > 0 && used >= cap ? "over" : share >= warn ? "warn" : "fine"

  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 })
    .format
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 })
    .format
  const full = `${percent(share)} of ${compact(cap)}`
  const standing =
    level === "over"
      ? `${compact(used - cap)} tokens over the limit`
      : `${compact(Math.max(cap - used, 0))} tokens left`

  // Groups keep the order of contextKinds, and rows their given order within a group.
  const groups = contextKinds
    .map((kind) => ({
      kind,
      rows: rows.filter((row) => row.kind === kind),
    }))
    .filter((group) => group.rows.length > 0)
    .map((group) => ({ ...group, tokens: group.rows.reduce((sum, row) => sum + row.tokens, 0) }))

  const canRemove = Boolean(onRemove) && rows.some((row) => row.removable)

  // The scale holds the whole window, and what went past it, so the limit keeps its place.
  const scale = Math.max(used, cap)
  const limitAt = scale > 0 ? round((cap / scale) * 100) : 0

  // Crossing the warning or the limit is news. What is on screen when the meter mounts is not.
  const [news, setNews] = React.useState<{ key: number; text: string } | null>(null)
  const seen = React.useRef<ContextLevel | null>(null)
  React.useEffect(() => {
    const before = seen.current
    seen.current = level
    if (!before || before === level) return
    const text =
      level === "over"
        ? `${title} is over the limit: ${standing}.`
        : level === "warn"
          ? `${title} is nearly full: ${full}, ${standing}.`
          : `${title} has room again: ${full}.`
    setNews((last) => ({ key: (last?.key ?? 0) + 1, text }))
    // Read from this render's figures; only a change of level is announced.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level])

  // A row that goes leaves focus on the page, so it moves to the button that took its place.
  React.useEffect(() => {
    const at = removedAt.current
    if (at === null) return
    removedAt.current = null
    if (document.activeElement !== document.body) return
    const buttons = root.current?.querySelectorAll<HTMLElement>(
      "[data-slot='context-meter-remove']"
    )
    if (buttons?.length) buttons[Math.min(at, buttons.length - 1)]?.focus()
    else root.current?.querySelector<HTMLElement>("[data-slot='context-meter-total']")?.focus()
  }, [items])

  const badge =
    level === "over" ? (
      <StatusBadge tone="danger" size="sm">
        Over the limit
      </StatusBadge>
    ) : level === "warn" ? (
      <StatusBadge tone="warning" size="sm">
        Nearly full
      </StatusBadge>
    ) : null

  const bar = (
    <div
      suppressHydrationWarning
      role="meter"
      aria-labelledby={headingId}
      aria-valuemin={0}
      aria-valuemax={cap}
      aria-valuenow={Math.min(used, cap)}
      aria-valuetext={`${full} used, ${standing}`}
      className={cn(
        "bg-muted relative flex h-2.5 w-full gap-px overflow-hidden rounded-full",
        FORCED_TRACK
      )}
    >
      {groups.map((group) => (
        <span
          key={group.kind}
          className={cn("h-full first:rounded-l-full", BAR_MOTION)}
          style={{
            width: `${scale > 0 ? round((group.tokens / scale) * 100) : 0}%`,
            background: KIND_COLORS[group.kind],
          }}
        />
      ))}
      {/* Where the window ends, when what is in it has gone past. */}
      {level === "over" && limitAt < 100 ? (
        <span
          aria-hidden
          className="bg-card absolute inset-y-0 w-0.5 forced-colors:bg-[Canvas]"
          style={{ left: `${limitAt}%` }}
        />
      ) : null}
    </div>
  )

  /** The rows, grouped by kind, with a button on anything removable. */
  const list = (
    <ul role="list" className="flex flex-col gap-4">
      {groups.map((group) => (
        <li key={group.kind}>
          <p className="flex items-baseline gap-2 text-xs">
            <span
              aria-hidden
              className="size-2 shrink-0 translate-y-px rounded-full forced-colors:border forced-colors:border-[CanvasText]"
              style={{ background: KIND_COLORS[group.kind] }}
            />
            <span className="min-w-0 flex-1 font-medium">{KIND_LABELS[group.kind]}</span>
            <span suppressHydrationWarning className="text-muted-foreground shrink-0 tabular-nums">
              {compact(group.tokens)}
            </span>
          </p>
          <ul role="list" className="mt-1.5 flex flex-col">
            <AnimatePresence initial={false}>
              {group.rows.map((row) => (
                <motion.li
                  key={row.id}
                  className="overflow-clip [overflow-clip-margin:2px]"
                  exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={reduce ? { duration: 0.15 } : { duration: 0.3, ease: EASE }}
                >
                  <div className="flex items-baseline gap-2 py-1 text-sm">
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere] break-words">
                      {row.label}
                    </span>
                    <span
                      suppressHydrationWarning
                      className="text-muted-foreground shrink-0 text-xs tabular-nums"
                    >
                      {compact(row.tokens)}
                    </span>
                    {row.removable && onRemove ? (
                      <button
                        type="button"
                        data-slot="context-meter-remove"
                        aria-label={`Remove ${row.label}`}
                        onClick={(event) => {
                          const buttons = Array.from(
                            root.current?.querySelectorAll<HTMLElement>(
                              "[data-slot='context-meter-remove']"
                            ) ?? []
                          )
                          removedAt.current = buttons.indexOf(event.currentTarget)
                          onRemove(row.id)
                        }}
                        className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 relative -my-1 grid size-6 shrink-0 place-items-center self-center rounded-md transition-colors outline-none focus-visible:ring-[3px] pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5"
                      >
                        <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
                          <path
                            d="m4 4 8 8m0-8-8 8"
                            stroke="currentColor"
                            strokeWidth={1.5}
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    ) : canRemove ? (
                      // Keeps the sizes in a column while some rows have a button and others do not.
                      <span aria-hidden className="w-6 shrink-0" />
                    ) : null}
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </li>
      ))}
    </ul>
  )

  const total = (
    <p
      data-slot="context-meter-total"
      tabIndex={-1}
      suppressHydrationWarning
      className={cn(
        "flex items-center gap-1.5 text-xs tabular-nums outline-none",
        level === "fine" ? "text-muted-foreground" : cn("font-medium", WARNING_TEXT)
      )}
    >
      {level === "fine" ? null : <WarningIcon />}
      <span suppressHydrationWarning>
        {compact(used)} used, {standing}
      </span>
    </p>
  )

  const live = (
    <p role="status" className="sr-only">
      {news ? <span key={news.key}>{news.text}</span> : null}
    </p>
  )

  if (size === "sm") {
    return (
      <section
        ref={root}
        data-slot="context-meter"
        data-level={level}
        aria-labelledby={headingId}
        className={cn("flex w-fit min-w-0 flex-col", className)}
        {...props}
      >
        <h2 id={headingId} className="sr-only">
          {title}
        </h2>
        <AnimatedPopover
          label={`${title}: ${full}`}
          align="end"
          className="w-80"
          trigger={
            <button
              type="button"
              className="bg-background hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50 focus-visible:ring-ring/50 inline-flex h-8 max-w-full items-center gap-2 rounded-full border px-2.5 text-xs font-medium shadow-xs transition-colors outline-none focus-visible:ring-[3px]"
            >
              <Ring share={share} level={level} />
              <span suppressHydrationWarning className="min-w-0 truncate tabular-nums">
                {full}
              </span>
              <span suppressHydrationWarning className="sr-only">
                {standing}. Show what is in the context.
              </span>
            </button>
          }
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium">{title}</p>
              {badge}
            </div>
            {bar}
            {total}
            <div className="border-t pt-3">{list}</div>
          </div>
        </AnimatedPopover>
        {live}
      </section>
    )
  }

  return (
    <section
      ref={root}
      data-slot="context-meter"
      data-level={level}
      aria-labelledby={headingId}
      className={cn(
        "bg-card text-card-foreground flex w-full min-w-0 flex-col gap-4 rounded-2xl border p-5 shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id={headingId} className="text-sm font-medium">
          {title}
        </h2>
        <div className="flex items-center gap-2.5">
          {badge}
          <p suppressHydrationWarning className="text-sm font-medium tabular-nums">
            {full}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {bar}
        {total}
      </div>

      {groups.length ? <div className="-mx-3 -mb-3 rounded-xl bg-muted/60 dark:bg-background/50 px-3 py-4">{list}</div> : null}
      {live}
    </section>
  )
}
