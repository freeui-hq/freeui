"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Check, CircleAlert } from "lucide-react"

import { MonthSwitcher } from "@/components/app/month-switcher"
import { Panel } from "@/components/app/panel"
import { dayOfMonth, firstDay, monthOf } from "@/lib/finance/dates"
import { dayAfterKey, firstMonth, lastBillMonth, weeksOf } from "@/lib/finance/planning"
import { thisMonth } from "@/lib/finance/spending"
import type { Occurrence } from "@/lib/finance/types"
import { formatDate } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { amountOf, lookOf, standingOf } from "./standing"

/** Chips that fit in a day. The rest are counted. */
const CHIPS = 3

function Chip({ item }: { item: Occurrence }) {
  const Mark = item.status === "overdue" ? CircleAlert : item.status === "paid" ? Check : null
  return (
    <span className={cn("rounded-md px-1.5 py-1 text-[0.6875rem]/3.5", lookOf(item).chip)}>
      <span className="line-clamp-2 font-medium">{item.recurring.name}</span>
      <span className="flex items-center justify-between gap-1">
        <span className="tabular-nums">{amountOf(item)}</span>
        {Mark ? <Mark className="size-3 shrink-0" strokeWidth={2.25} /> : null}
      </span>
    </span>
  )
}

/**
 * A month of bills, subscriptions, transfers and pay. One day is in the tab order: arrow keys move
 * between days, Home and End to the ends of the week, Page Up and Page Down between months. Enter or
 * a click chooses the day, which the list beside the calendar then shows, and again lets it go.
 */
export function Calendar({
  day,
  chosen,
  items,
  onMove,
  onChoose,
}: {
  /** The day the keyboard is on. The calendar shows its month. */
  day: string
  chosen: string | null
  /** Everything in the month. */
  items: Occurrence[]
  onMove: (day: string) => void
  onChoose: (day: string | null) => void
}) {
  const state = useAppState()
  const grid = React.useRef<HTMLTableElement>(null)
  const hint = React.useId()
  const month = monthOf(day)
  const weeks = weeksOf(month)

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      onChoose(chosen === day ? null : day)
      return
    }
    if (event.key === "Escape") return onChoose(null)
    const next = dayAfterKey(state, day, event.key)
    if (!next) return
    event.preventDefault()
    // It may be in another month, so it has to be on the page before it can be focused.
    flushSync(() => onMove(next))
    grid.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus()
  }

  return (
    <Panel
      title={<span aria-live="polite">{formatDate(month, "monthYear")}</span>}
      actions={
        <MonthSwitcher
          named={false}
          month={month}
          first={firstMonth(state)}
          last={lastBillMonth(state)}
          onChange={(next) => onMove(next === thisMonth(state) ? state.today : firstDay(next))}
        />
      }
      className="gap-4 overflow-hidden"
    >
      {/* The days run to the edges of the panel. */}
      <div className="-mx-5 -mb-5">
        <table
          ref={grid}
          role="grid"
          aria-label={formatDate(month, "monthYear")}
          aria-describedby={hint}
          onKeyDown={onKeyDown}
          className="w-full table-fixed border-separate border-spacing-0"
        >
          <thead>
            <tr>
              {weeks[1]!.map((date) => (
                <th key={date} scope="col" className="pb-2 text-xs font-normal text-muted-foreground @xl:ps-3 @xl:text-start">
                  {formatDate(date!, "weekday")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, i) => (
              <tr key={i}>
                {week.map((date, weekday) => {
                  const cell = "h-14 border-t p-0 align-top not-first:border-s @xl:h-32"
                  if (!date) return <td key={weekday} className={cn(cell, "bg-background/60")} />
                  const here = items.filter((item) => item.due === date)
                  const today = date === state.today
                  return (
                    <td
                      key={weekday}
                      role="gridcell"
                      data-day={date}
                      tabIndex={date === day ? 0 : -1}
                      aria-selected={date === chosen}
                      aria-current={today ? "date" : undefined}
                      onClick={() => {
                        onMove(date)
                        onChoose(chosen === date ? null : date)
                      }}
                      className={cn(
                        cell,
                        "cursor-pointer transition-colors outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:ring-inset",
                        "aria-selected:bg-primary/5 aria-selected:not-focus-visible:inset-ring-2 aria-selected:not-focus-visible:inset-ring-primary"
                      )}
                    >
                      {/* What a screen reader hears, in place of the chips. */}
                      <span className="sr-only">
                        {[
                          formatDate(date, "long"),
                          ...here.map((item) => `${item.recurring.name}, ${amountOf(item)}, ${standingOf(item, state.today)}`),
                        ].join(". ")}
                      </span>
                      <div aria-hidden className="flex flex-col items-center gap-1 p-1 @xl:items-stretch @xl:p-1.5">
                        <span
                          className={cn(
                            "grid size-6 place-items-center rounded-full text-xs",
                            today ? "bg-primary font-semibold text-primary-foreground" : date < state.today && "text-muted-foreground"
                          )}
                        >
                          {dayOfMonth(date)}
                        </span>
                        <span className="flex gap-1 @xl:hidden">
                          {here.slice(0, CHIPS).map((item) => (
                            <span key={item.id} className={cn("size-1.5", lookOf(item).dot)} />
                          ))}
                        </span>
                        <span className="hidden flex-col gap-1 @xl:flex">
                          {here.slice(0, CHIPS).map((item) => (
                            <Chip key={item.id} item={item} />
                          ))}
                          {here.length > CHIPS ? (
                            <span className="px-1.5 text-[0.6875rem] text-muted-foreground">{here.length - CHIPS} more</span>
                          ) : null}
                        </span>
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p id={hint} hidden>
        Arrow keys move between days, and Page Up and Page Down between months. Enter shows what is on a day.
      </p>
    </Panel>
  )
}
