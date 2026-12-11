"use client"

import * as React from "react"

import { Panel } from "@/components/app/panel"
import { WEEK_START } from "@/lib/config"
import { addDays, dateOf, dayOfMonth, sameDay } from "@/lib/finance/dates"
import { quietDays, shades, yearOfDays, type Period } from "@/lib/finance/reports"
import { isSpending } from "@/lib/finance/spending"
import { formatDate, formatMoney, formatPeriod, formatWhole } from "@/lib/format"
import { useAppState, useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

import { useTapOutside } from "./use-tap-outside"

/** How much of the colour a day's square takes, from the least spent to the most. */
const TINTS = [24, 42, 60, 80, 100]
const tint = (shade: number) => `color-mix(in oklab, var(--chart-1) ${TINTS[shade]}%, var(--card))`

/** S, M, T and so on. January 4, 1970 was a Sunday. */
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => formatDate(dateOf(3 + WEEK_START + i), "weekday").charAt(0))

/** "Wed, Dec 9, 2026": there are two Decembers in a year and a bit. */
const dayName = (date: string) => `${formatDate(date, "weekday")}, ${formatDate(date, "full")}`

/** The day being read, and where its square is. */
type Reading = { date: string; by: "pointer" | "keyboard"; x: number; y: number; width: number }

/**
 * A year of spending: a square a day and a column a week, deeper for more, and a dot for a day with
 * nothing spent. The chosen period stands out. Hover, tap or use the arrow keys to read a day.
 */
export function YearByDay({ period }: { period: Period }) {
  const state = useAppState()
  const { today } = state
  const id = React.useId()
  const chart = React.useRef<HTMLDivElement>(null)
  const [reading, setReading] = React.useState<Reading | null>(null)
  useTapOutside(chart, reading !== null, () => setReading(null))

  const weeks = yearOfDays(state)
  const days = weeks.flat().filter((day) => day !== null)
  const steps = shades(days.map((day) => day.amount))
  const first = days[0]!.date
  const read = reading && days.find((day) => day.date === reading.date)

  function show(date: string | undefined, by: Reading["by"]) {
    const square = chart.current?.querySelector<HTMLElement>(`[data-date="${date}"]`)
    if (!date || !square) return
    const x = square.offsetLeft + square.offsetWidth / 2
    setReading({ date, by, x, y: square.offsetTop, width: chart.current!.clientWidth })
  }

  function point(event: React.PointerEvent) {
    show((event.target as Element).closest<HTMLElement>("[data-date]")?.dataset.date, "pointer")
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") return setReading(null)
    const from = reading?.date ?? today
    const to = {
      ArrowUp: addDays(from, -1),
      ArrowDown: addDays(from, 1),
      ArrowLeft: addDays(from, -7),
      ArrowRight: addDays(from, 7),
      PageUp: sameDay(from, -1),
      PageDown: sameDay(from, 1),
      Home: first,
      End: today,
    }[event.key]
    if (to === undefined) return
    event.preventDefault()
    show(to < first ? first : to > today ? today : to, "keyboard")
  }

  return (
    <Panel title="The year by day" description={<Quiet period={period} />}>
      <div
        ref={chart}
        role="group"
        aria-roledescription="chart"
        aria-label={`Spending on each day from ${formatDate(first, "full")} to ${formatDate(today, "full")}`}
        aria-describedby={`${id}-hint`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          if (!reading && event.currentTarget.matches(":focus-visible")) show(today, "keyboard")
        }}
        onBlur={() => setReading(null)}
        onPointerDown={point}
        onPointerMove={point}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") setReading(null)
        }}
        onPointerCancel={() => setReading(null)}
        // Until there are weeks enough to fill the line, its squares are no wider than 2rem.
        style={{ paddingInlineEnd: `max(0px, 100% - ${weeks.length * 2}rem)` }}
        // The whole year on one line or, where that would be too small to tap, as many weeks as fit.
        className="relative grid grid-cols-[repeat(auto-fit,minmax(0.8125rem,1fr))] gap-x-[3px] gap-y-4 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-card @min-[40rem]:grid-cols-[repeat(auto-fit,minmax(0.5rem,1fr))]"
      >
        <div aria-hidden className="grid content-start gap-[3px] @max-[40rem]:hidden">
          <span className="h-5" />
          {WEEKDAYS.map((letter, i) => (
            <span key={i} className="relative aspect-square">
              <span className="absolute inset-0 grid place-items-center text-[0.6875rem] leading-none text-muted-foreground">
                {letter}
              </span>
            </span>
          ))}
        </div>
        {weeks.map((week, i) => {
          const start = week.find((day) => day && dayOfMonth(day.date) === 1)
          return (
            <div key={i} aria-hidden className="grid content-start gap-[3px]">
              <span className="h-5 w-0 text-xs whitespace-nowrap text-muted-foreground">
                {start ? formatDate(start.date, "shortMonth") : null}
              </span>
              {week.map((day, weekday) =>
                day ? (
                  <Day
                    key={weekday}
                    date={day.date}
                    shade={day.amount > 0 ? steps.filter((step) => day.amount >= step).length : null}
                    faded={day.date < period.from || day.date > period.to}
                    read={day.date === reading?.date}
                  />
                ) : (
                  <span key={weekday} className="aspect-square" />
                )
              )}
            </div>
          )
        })}

        {reading && read ? (
          <div
            aria-hidden
            className="pointer-events-none absolute z-10 w-max max-w-44 rounded-lg border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md"
            style={{
              bottom: `calc(100% - ${reading.y - 6}px)`,
              ...(reading.x > reading.width / 2 ? { right: reading.width - reading.x - 12 } : { left: reading.x - 12 }),
            }}
          >
            <p className="text-muted-foreground">{dayName(read.date)}</p>
            <p className="mt-0.5 text-sm font-medium tabular-nums">
              {read.amount > 0 ? formatMoney(read.amount) : "Nothing spent"}
            </p>
            <Spent date={read.date} />
          </div>
        ) : null}
        <p id={`${id}-hint`} hidden>
          Use the arrow keys to move by a day or a week, and Page Up and Page Down to move by a month.
        </p>
        <p aria-live="polite" className="sr-only">
          {reading?.by === "keyboard" && read
            ? `${dayName(read.date)}: ${read.amount > 0 ? formatMoney(read.amount) : "nothing spent"}`
            : ""}
        </p>
      </div>
      {days.some((day) => day.amount > 0) ? <Key most={steps.at(-1)!} /> : null}
    </Panel>
  )
}

function Day({ date, shade, faded, read }: { date: string; shade: number | null; faded: boolean; read: boolean }) {
  return (
    <span data-date={date} className={cn("grid aspect-square place-items-center rounded-[3px]", read && "ring-2 ring-foreground")}>
      {shade === null ? (
        <span className={cn("size-1 rounded-full bg-muted-foreground/60", faded && "opacity-40")} />
      ) : (
        <span className={cn("size-full rounded-[3px]", faded && "opacity-30")} style={{ background: tint(shade) }} />
      )}
    </span>
  )
}

/** What the dot and the squares mean. */
function Key({ most }: { most: number }) {
  return (
    <p aria-hidden className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
      <span className="size-1 rounded-full bg-muted-foreground/60" />
      <span className="ms-0.5 me-3">Nothing spent</span>
      {TINTS.map((each, shade) => (
        <span key={each} className="size-3 rounded-[3px]" style={{ background: tint(shade) }} />
      ))}
      <span className="ms-0.5">
        <span className="tabular-nums">{formatWhole(most)}</span> and up
      </span>
    </p>
  )
}

/** How many of the period's days were quiet. */
function Quiet({ period }: { period: Period }) {
  const { transactions, since } = useAppState()
  // Nothing is known of the days before the first.
  const from = period.from < since ? since : period.from
  if (from > period.to) return null
  const { count, longest } = quietDays(transactions, { from, to: period.to })
  return (
    <span className="block text-pretty">
      {count === 0
        ? `Something was spent every day, ${formatPeriod(period)}.`
        : `${formatPeriod(period)} had ${count === 1 ? "1 day" : `${count} days`} with nothing spent.`}
      {longest.days > 1 ? ` The longest run was ${longest.days}, from ${formatDate(longest.from)}.` : null}
    </span>
  )
}

/** Where a day's money went, the most first. */
function Spent({ date }: { date: string }) {
  const bought = useStore("transactions")
    .filter((t) => t.date === date && isSpending(t) && t.amount < 0)
    .sort((a, b) => a.amount - b.amount)
    .map((t) => t.merchant ?? t.description)
  if (!bought.length) return null
  return (
    <p className="mt-0.5 text-muted-foreground">
      {bought.slice(0, 2).join(", ")}
      {bought.length > 2 ? ` and ${bought.length - 2} more` : null}
    </p>
  )
}
