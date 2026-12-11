"use client"

import * as React from "react"

import { monthOf } from "@/lib/finance/dates"
import { highest, type MonthValue, type Period } from "@/lib/finance/reports"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

import { useTapOutside } from "./use-tap-outside"

/**
 * A bar a month, with the months of the chosen period standing out. The line above says which came
 * to the most or, for a month that is hovered, tapped or reached with the arrow keys, what it did.
 */
export function MonthBars({
  months,
  period,
  label,
  format,
  none = "None",
  colour = "var(--chart-1)",
  labelled = false,
  className,
}: {
  months: MonthValue[]
  period: Period
  /** What the bars show, for screen readers. */
  label: string
  format: (value: number) => string
  /** What to say of a month that has no figure. */
  none?: string
  colour?: string
  /** Writes the figures of the chosen months over their bars. */
  labelled?: boolean
  /** Classes of the plot, such as its height. */
  className?: string
}) {
  const chart = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState<{ index: number; by: "pointer" | "keyboard" } | null>(null)
  useTapOutside(chart, active !== null, () => setActive(null))

  const last = months.length - 1
  const read = active ? months[active.index] : undefined
  const say = (value: number | null) => (value === null ? none : format(value))
  const most = highest(months)
  const isSame = months.every(({ value }) => value === most.value)
  const isThatYear = most.month.slice(0, 4) === months[last]!.month.slice(0, 4)
  const values = months.map(({ value }) => value ?? 0)
  const high = Math.max(0, ...values)
  const low = Math.min(0, ...values)
  const percent = (value: number) => `${Math.round((value / (high - low || 1)) * 1000) / 10}%`

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") return setActive(null)
    const from = active?.index ?? last
    const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[event.key]
    if (to === undefined) return
    event.preventDefault()
    setActive({ index: Math.max(0, Math.min(last, to)), by: "keyboard" })
  }

  return (
    <div
      ref={chart}
      role="group"
      aria-roledescription="chart"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) setActive({ index: last, by: "keyboard" })
      }}
      onBlur={() => setActive(null)}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") setActive(null)
      }}
      onPointerCancel={() => setActive(null)}
      className="flex min-w-0 flex-1 flex-col rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-card"
    >
      <p aria-hidden className={cn("text-xs whitespace-nowrap", read ? "text-foreground" : "text-muted-foreground")}>
        {read ? `${formatDate(read.month, "monthYear")}: ` : isSame ? "Every month: " : "Most: "}
        <span className="tabular-nums">{say((read ?? most).value)}</span>
        {read || isSame ? null : `, in ${formatDate(most.month, isThatYear ? "shortMonth" : "shortMonthYear")}`}
      </p>

      <div aria-hidden className={cn("mt-2 grid auto-cols-fr grid-flow-col", labelled && "pt-5", className)}>
        {months.map(({ month, value: figure }, index) => {
          const value = figure ?? 0
          const chosen = month >= monthOf(period.from) && month <= monthOf(period.to)
          const faded = active ? active.index !== index : !chosen
          const fade = cn("transition-opacity duration-150 motion-reduce:transition-none", faded && "opacity-35")
          return (
            <span
              key={month}
              onPointerEnter={() => setActive({ index, by: "pointer" })}
              onPointerDown={() => setActive({ index, by: "pointer" })}
              className="relative"
            >
              <span
                className={cn("absolute inset-x-[22%]", value > 0 ? "min-h-0.5 rounded-t-[4px]" : "rounded-b-[4px]", fade)}
                style={{
                  bottom: percent(Math.min(0, value) - low),
                  height: percent(Math.abs(value)),
                  background: value < 0 ? "var(--warm)" : colour,
                }}
              />
              {labelled && chosen && figure !== null ? (
                <span
                  className={cn("absolute inset-x-0 mb-1 text-center text-[0.625rem] font-medium tabular-nums max-sm:text-[0.6875rem] @md:text-xs", fade)}
                  style={{ bottom: percent(Math.max(0, value) - low) }}
                >
                  {format(value)}
                </span>
              ) : null}
              <span className="absolute inset-x-0 border-b" style={{ bottom: percent(-low) }} />
            </span>
          )
        })}
      </div>
      <div aria-hidden className="grid auto-cols-fr grid-flow-col pt-1 text-center text-[0.6875rem] leading-4 text-muted-foreground">
        {months.map(({ month }, index) => (
          <span key={month} className={cn(active?.index === index && "text-foreground")}>
            {formatDate(month, "shortMonth").charAt(0)}
          </span>
        ))}
      </div>

      <ul className="sr-only">
        {months.map(({ month, value }) => (
          <li key={month}>
            {formatDate(month, "monthYear")}: {say(value)}
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="sr-only">
        {active?.by === "keyboard" && read ? `${formatDate(read.month, "monthYear")}: ${say(read.value)}` : ""}
      </p>
    </div>
  )
}
