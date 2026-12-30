"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"
import { Sparkline } from "@/registry/freeui/ui/sparkline"
import { StatusBadge } from "@/registry/freeui/ui/status-badge"

/** What one model, agent or step of the work has used. */
export type UsageSlice = {
  /** Such as "Drafting" or the model's name. Unique within the list. */
  label: string
  /** Tokens it used, shown compact. */
  tokens?: number
  /** What it cost, in the same currency as the budget. */
  cost: number
}

/** How a run stands against its budget: within it, near it, or past it. */
export type UsageLevel = "fine" | "warn" | "over"

export interface UsageMeterProps extends Omit<
  React.ComponentProps<"section">,
  "title" | "children"
> {
  /** What has been spent so far. */
  cost: number
  /** What may be spent. */
  budget: number
  /** Tokens used so far, shown beside the cost. */
  tokens?: number
  /** Heading of the card, which also names the meter. */
  title?: string
  /** What the budget covers, such as "this month", beside the heading. */
  period?: string
  /** The share of the budget at which the tone turns to a warning. */
  warnAt?: number
  /** Where the spend went, as a stacked bar and a list under the meter. */
  breakdown?: UsageSlice[]
  /** What was spent in earlier periods, oldest first, as a sparkline. */
  history?: number[]
  /** "ticks" draws the meter and the breakdown as rows of small upright marks, in place of solid bars. */
  variant?: "bar" | "ticks"
  /** "sm" is a line and a bar for a header or a sidebar, without the breakdown or the sparkline. */
  size?: "sm" | "md"
  /** ISO 4217 currency of every amount. */
  currency?: string
  /** Locale of every number. */
  locale?: string
  /** Controls at the end of the header, such as a link to the bill. */
  actions?: React.ReactNode
}

// status-badge's colours: shadcn's tokens have no caution, so warnings are the theme's red, turned.
// A theme with an amber of its own names it --warning.
const WARNING = "var(--warning, oklch(from var(--destructive) calc(l + 0.1) calc(c * 0.8) 75))"

const FILL: Record<UsageLevel, string> = {
  fine: "var(--primary)",
  warn: WARNING,
  over: WARNING,
}

// Mixed toward the foreground, so small text keeps 4.5:1 on the card in light and dark themes.
const WARNING_TEXT = "text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]"

// Forced colours paint the track in the page's colour, so a border shows the whole budget.
const FORCED_TRACK = "forced-colors:border forced-colors:border-[CanvasText]"

// --chart-1 to --chart-5 where the theme has them. Some themes have none, so each falls back to a
// colour built from tokens every shadcn/ui theme defines.
const FALLBACKS = [
  "var(--primary)",
  "var(--muted-foreground)",
  "color-mix(in srgb, var(--primary) 50%, var(--foreground))",
  "color-mix(in srgb, var(--muted-foreground) 45%, var(--foreground))",
  "color-mix(in srgb, var(--primary) 45%, var(--muted-foreground))",
]

/** The five chart colours, then tints and shades of them. */
function sliceColor(index: number) {
  const base = `var(--chart-${(index % 5) + 1}, ${FALLBACKS[index % 5]})`
  const round = Math.floor(index / 5)
  if (round === 0) return base
  const toward =
    round === 1
      ? "var(--muted-foreground)"
      : round % 2 === 1
        ? "var(--background)"
        : "var(--foreground)"
  return `color-mix(in srgb, ${base} ${round < 3 ? 60 : 35}%, ${toward})`
}

const OVERAGE =
  "repeating-linear-gradient(-45deg, var(--destructive) 0 2px, color-mix(in srgb, var(--destructive) 35%, transparent) 2px 6px)"

const round = (n: number) => Math.round(n * 100) / 100
const atLeast = (n: number | undefined, least = 0) =>
  Number.isFinite(n) ? Math.max(least, n as number) : least

const BAR_MOTION =
  "transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"

// How many ticks a bar has at which width, so they stay about 6px apart. The first and the last
// touch the ends of the bar, and the server's HTML is right at any width.
const TICKS = cn(
  "[--ticks:16] @min-[8rem]:[--ticks:22] @min-[10rem]:[--ticks:28] @min-[12rem]:[--ticks:34] @min-[14rem]:[--ticks:40] @min-[17rem]:[--ticks:48] @min-[20rem]:[--ticks:56] @min-[24rem]:[--ticks:68] @min-[29rem]:[--ticks:82] @min-[36rem]:[--ticks:100] @min-[44rem]:[--ticks:124] @min-[56rem]:[--ticks:156]",
  "[--tick:3px] [--pitch:calc((100%-var(--tick))/(var(--ticks)-1))]",
  "[mask-image:repeating-linear-gradient(to_right,#000_0_var(--tick),transparent_var(--tick)_var(--pitch))]"
)

/** Colours a bar of ticks from the start up to a share of it, always by whole ticks. */
type Fill = { id: string; to: number; color: string }

/**
 * A bar as a row of ticks. Each fill starts at the start and the shorter ones lie over the longer.
 * It ends 1px short of the next tick, so that rounding never tints that one's edge.
 * A meter with something spent has a tick for it, and is only full once the budget is.
 */
function Ticks({ fills, mark, className }: { fills: Fill[]; mark?: number; className?: string }) {
  return (
    <span aria-hidden className={cn("@container relative block overflow-hidden", className)}>
      <span className={cn("absolute inset-0 bg-muted-foreground/25 forced-colors:bg-[GrayText]", TICKS)}>
        {mark ? (
          <span
            className="absolute inset-y-0 w-[calc(var(--tick)+2px)] bg-muted-foreground forced-colors:bg-[CanvasText]"
            style={{ left: `calc(round(${mark} * var(--ticks), 1) * var(--pitch) - 1px)` }}
          />
        ) : null}
        {fills
          .toSorted((a, b) => b.to - a.to)
          .map((fill) => (
            <span
              key={fill.id}
              className={cn("absolute inset-y-0 left-0 forced-colors:bg-[Highlight]!", BAR_MOTION)}
              style={{
                background: fill.color,
                width:
                  fill.to <= 0
                    ? 0
                    : fill.to >= 1
                      ? "100%"
                      : `calc(clamp(1, round(${Math.round(fill.to * 1e4) / 1e4} * var(--ticks), 1), var(--ticks) - 1) * var(--pitch) - 1px)`,
              }}
            />
          ))}
      </span>
    </span>
  )
}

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

/**
 * The spend against the budget. Past the budget the overage is hatched beyond a notch, so that
 * going over reads as a change of pattern and not of colour alone. Forced colours drop backgrounds,
 * so there the bar takes system colours instead.
 */
function Bar({
  cost,
  budget,
  warnAt,
  level,
}: {
  cost: number
  budget: number
  warnAt: number
  level: UsageLevel
}) {
  const scale = Math.max(cost, budget)
  const within = scale > 0 ? round((Math.min(cost, budget) / scale) * 100) : 0
  const mark = scale > 0 ? round(((budget * warnAt) / scale) * 100) : 0
  return (
    <>
      <span
        className={cn(
          "absolute inset-y-0 left-0 forced-colors:bg-[Highlight]",
          level === "over" ? "rounded-l-full" : "rounded-full",
          BAR_MOTION
        )}
        style={{ width: `${within}%`, background: FILL[level] }}
      />
      <span
        className={cn(
          "absolute inset-y-0 right-0 rounded-r-full forced-colors:bg-[CanvasText]",
          level === "over" && "border-card border-l-2 forced-colors:border-[Canvas]",
          BAR_MOTION
        )}
        style={{
          width: level === "over" ? `${round(100 - within)}%` : "0%",
          background: OVERAGE,
        }}
      />
      {/* Where the warning begins, so the bar shows how close it is before the tone changes. */}
      {level === "fine" && mark > 0 && mark < 100 ? (
        <span
          aria-hidden
          className="bg-card absolute inset-y-0 w-px forced-colors:bg-[Canvas]"
          style={{ left: `${mark}%` }}
        />
      ) : null}
    </>
  )
}

/**
 * Tokens and spend against a budget: the cost rolling to its new value, a bar with a mark where the
 * warning begins, and the tone turning at the warning and again past the budget, in words as well
 * as colour. With a breakdown it stacks the spend by model or step; with a history it draws the
 * earlier periods as a sparkline.
 */
export function UsageMeter({
  cost,
  budget,
  tokens,
  title = "Usage",
  period,
  warnAt = 0.8,
  breakdown,
  history,
  variant = "bar",
  size = "md",
  currency = "USD",
  locale = "en-US",
  actions,
  className,
  ...props
}: UsageMeterProps) {
  const id = React.useId()
  const headingId = `${id}-heading`

  const isTicks = variant === "ticks"
  const spent = atLeast(cost)
  const cap = atLeast(budget)
  const share = Math.min(Math.max(warnAt, 0), 1)
  const level: UsageLevel =
    cap > 0 && spent >= cap ? "over" : cap > 0 && spent >= cap * share ? "warn" : "fine"

  const whole = Number.isInteger(spent) && Number.isInteger(cap)
  const money: Intl.NumberFormatOptions = {
    style: "currency",
    currency,
    ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
  }
  const format = new Intl.NumberFormat(locale, money).format
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 })
    .format
  const standing = `${format(spent)} of ${format(cap)}, ${
    level === "over" ? `${format(spent - cap)} over` : `${format(cap - spent)} left`
  }`

  // What has changed is news; what is already on screen when the meter mounts is not. Each message
  // gets a node of its own, so the same words twice are read twice.
  const [news, setNews] = React.useState<{ key: number; text: string } | null>(null)
  const seen = React.useRef<UsageLevel | null>(null)
  React.useEffect(() => {
    const before = seen.current
    seen.current = level
    if (!before || before === level) return
    const text =
      level === "over"
        ? `Over the ${title.toLowerCase()} budget: ${standing}.`
        : level === "warn"
          ? `Near the ${title.toLowerCase()} budget: ${standing}.`
          : `Back within the ${title.toLowerCase()} budget: ${standing}.`
    setNews((last) => ({ key: (last?.key ?? 0) + 1, text }))
    // The text is read from this render's figures, and only a change of level is announced.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level])

  const badge =
    level === "over" ? (
      <StatusBadge tone="danger" size="sm">
        Over budget
      </StatusBadge>
    ) : level === "warn" ? (
      <StatusBadge tone="warning" size="sm">
        Near budget
      </StatusBadge>
    ) : null

  const meter = (
    <div
      suppressHydrationWarning
      role="meter"
      aria-labelledby={headingId}
      aria-valuemin={0}
      aria-valuemax={cap}
      aria-valuenow={Math.min(spent, cap)}
      aria-valuetext={standing}
      className={cn(
        "relative",
        isTicks
          ? size === "sm" ? "h-2.5" : "h-4"
          : cn("bg-muted overflow-hidden rounded-full", size === "sm" ? "h-1.5" : "h-2.5", FORCED_TRACK)
      )}
    >
      {isTicks ? (
        <Ticks
          className="h-full"
          mark={level === "fine" && share < 1 ? share : undefined}
          fills={
            level === "over"
              ? [
                  // A tick is too narrow for the hatching of the solid bar. The words say it too.
                  { id: "over", to: 1, color: "var(--destructive)" },
                  { id: "spent", to: cap / spent, color: FILL.over },
                ]
              : [{ id: "spent", to: cap > 0 ? spent / cap : 0, color: FILL[level] }]
          }
        />
      ) : (
        <Bar cost={spent} budget={cap} warnAt={share} level={level} />
      )}
    </div>
  )

  const live = (
    <p role="status" className="sr-only">
      {news ? <span key={news.key}>{news.text}</span> : null}
    </p>
  )

  if (size === "sm") {
    return (
      <section
        data-slot="usage-meter"
        data-level={level}
        aria-labelledby={headingId}
        className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}
        {...props}
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <h2 id={headingId} className="min-w-0 truncate font-medium">
            {title}
          </h2>
          <p
            suppressHydrationWarning
            className={cn(
              "shrink-0 tabular-nums",
              level === "fine" ? "text-muted-foreground" : WARNING_TEXT
            )}
          >
            {level === "over" ? (
              <span suppressHydrationWarning className="inline-flex items-center gap-1">
                <WarningIcon />
                {format(spent - cap)} over
              </span>
            ) : (
              <>
                <span suppressHydrationWarning className="text-foreground font-medium">
                  {format(spent)}
                </span>{" "}
                of {format(cap)}
              </>
            )}
          </p>
        </div>
        {meter}
        {live}
      </section>
    )
  }

  const slices = (breakdown ?? []).map((slice, index) => ({
    ...slice,
    cost: atLeast(slice.cost),
    color: sliceColor(index),
    nameId: `${id}-slice-${index}`,
  }))
  const sliceTotal = slices.reduce((sum, slice) => sum + slice.cost, 0)
  const readings = (history ?? []).filter(Number.isFinite)

  return (
    <section
      data-slot="usage-meter"
      data-level={level}
      aria-labelledby={headingId}
      className={cn(
        "bg-card text-card-foreground @container flex w-full min-w-0 flex-col gap-5 rounded-2xl border p-5 shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      <div className="flex gap-4">
        <div className="min-w-0 flex-1 break-words">
          <h2 id={headingId} className="py-1.5 text-sm font-medium">
            {title}
          </h2>
        </div>
        {period ? (
          <p suppressHydrationWarning className="text-muted-foreground py-1.5 text-sm">
            {period}
          </p>
        ) : null}
        {actions ? <div className="flex h-8 shrink-0 items-center gap-2">{actions}</div> : null}
      </div>

      <div>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="text-3xl font-medium tracking-tight">
              <NumberTicker value={spent} format={money} locales={locale} />
            </p>
            <p
              suppressHydrationWarning
              className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums"
            >
              <span suppressHydrationWarning>of {format(cap)} budget</span>
              {tokens === undefined ? null : (
                <>
                  <span aria-hidden>·</span>
                  <span suppressHydrationWarning>{compact(atLeast(tokens))} tokens</span>
                </>
              )}
            </p>
          </div>
          <div className="flex min-w-0 flex-col items-end gap-1.5">
            {badge}
            {readings.length > 1 ? (
              <Sparkline
                values={readings}
                variant="area"
                // Spending is not a gain, so the line keeps the theme's quiet colour either way.
                color="var(--muted-foreground)"
                label={`Spend over the last ${readings.length} periods`}
                className="h-7 w-24"
              />
            ) : null}
          </div>
        </div>

        <div className="mt-4">{meter}</div>

        <p
          suppressHydrationWarning
          className={cn(
            "mt-3 flex items-start gap-1.5 text-xs tabular-nums",
            level === "fine" ? "text-muted-foreground" : cn("font-medium", WARNING_TEXT)
          )}
        >
          {level === "fine" ? null : (
            <span className="flex h-4 items-center">
              <WarningIcon />
            </span>
          )}
          {level === "over"
            ? `${format(spent - cap)} over the budget`
            : level === "warn"
              ? `${format(cap - spent)} left of the budget`
              : `${format(cap - spent)} left`}
        </p>
      </div>

      {slices.length && sliceTotal > 0 ? (
        <div className="-mx-3 -mb-3 rounded-xl bg-muted/60 dark:bg-background/50 px-3 py-4">
          {isTicks ? (
            <Ticks
              className="h-3"
              fills={slices.map((slice, at) => ({
                id: slice.label,
                to: slices.slice(0, at + 1).reduce((sum, { cost }) => sum + cost, 0) / sliceTotal,
                color: slice.color,
              }))}
            />
          ) : (
            <div
              aria-hidden
              className={cn(
                "bg-muted flex h-2 w-full gap-0.5 overflow-hidden rounded-full",
                FORCED_TRACK
              )}
            >
              {slices.map((slice) => (
                <span
                  key={slice.label}
                  className={cn("h-full first:rounded-l-full last:rounded-r-full", BAR_MOTION)}
                  style={{
                    width: `${round((slice.cost / sliceTotal) * 100)}%`,
                    background: slice.color,
                  }}
                />
              ))}
            </div>
          )}
          <ul role="list" className="mt-3.5 flex flex-col gap-2.5">
            {slices.map((slice) => (
              <li key={slice.label} className="flex items-baseline gap-2.5 text-sm">
                <span
                  aria-hidden
                  className="size-2 shrink-0 translate-y-px rounded-full forced-colors:border forced-colors:border-[CanvasText]"
                  style={{ background: slice.color }}
                />
                <span className="min-w-0 flex-1 break-words">{slice.label}</span>
                {slice.tokens === undefined ? null : (
                  <span
                    suppressHydrationWarning
                    className="text-muted-foreground shrink-0 text-xs tabular-nums"
                  >
                    {compact(atLeast(slice.tokens))}
                  </span>
                )}
                <span suppressHydrationWarning className="shrink-0 font-medium tabular-nums">
                  {format(slice.cost)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {live}
    </section>
  )
}
