"use client"

import { Check } from "lucide-react"

import { CategoryMark } from "@/components/app/category-mark"
import { Panel, type PanelProps } from "@/components/app/panel"
import { Button } from "@/components/ui/button"
import { openDialog } from "@/lib/dialogs"
import { frozenCard } from "@/lib/finance/attention"
import { dayOfMonth } from "@/lib/finance/dates"
import { canArrive, canPay } from "@/lib/finance/planning"
import type { Occurrence } from "@/lib/finance/types"
import { formatDate } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { pay } from "./pay"
import { amountOf, lookOf, standingOf } from "./standing"

/** What the button does that pays one, or says that it has come. */
const WAYS = { bill: "Pay now", subscription: "Pay now", transfer: "Move now", income: "It arrived" }

function Amount({ item }: { item: Occurrence }) {
  return (
    <span className={cn("text-sm tabular-nums", item.recurring.kind === "income" && "font-medium text-positive")}>
      {amountOf(item)}
    </span>
  )
}

function Day({ item }: { item: Occurrence }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex w-10 shrink-0 flex-col items-center rounded-lg py-1.5 leading-none",
        item.status === "overdue" ? lookOf(item).chip : "bg-muted"
      )}
    >
      <span className="text-[0.625rem] font-medium uppercase max-sm:text-[0.6875rem]">{formatDate(item.due, "weekday")}</span>
      <span className="mt-1 text-sm font-semibold">{dayOfMonth(item.due)}</span>
    </span>
  )
}

/** What it is called, as a button to change it with, unless it has been stopped. All of its row presses it. */
function Name({ item: { recurring } }: { item: Occurrence }) {
  if (recurring.until) return <span className="truncate">{recurring.name}</span>
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => openDialog({ kind: "bill", bill: recurring })}
      className="truncate text-start outline-none after:absolute after:inset-0"
    >
      <span className="sr-only">Change </span>
      {recurring.name}
    </button>
  )
}

const ROW =
  "relative -mx-2.5 flex items-center gap-3.5 rounded-xl px-2.5 has-aria-[haspopup]:transition-colors has-aria-[haspopup]:hover:bg-muted/70 has-[[aria-haspopup]:focus-visible]:ring-[3px] has-[[aria-haspopup]:focus-visible]:ring-ring/50"

/** One bill: how it stands, what it comes to, and a way to pay it when it waits for one. */
function Row({
  item,
  mark,
  onPay,
}: {
  item: Occurrence
  mark: React.ReactNode
  onPay: () => void
}) {
  const state = useAppState()
  const late = item.status === "overdue"
  const frozen = late ? frozenCard(state, item) : undefined
  return (
    <li className={cn(ROW, "py-2")}>
      {mark}
      <div className="min-w-0 flex-1">
        <p className="flex text-sm font-medium">
          <Name item={item} />
        </p>
        <p className={cn("mt-0.5 text-xs", late ? "font-medium text-destructive" : "text-muted-foreground")}>
          {standingOf(item, state.today)}
        </p>
        {frozen ? <p className="text-xs text-muted-foreground">Your {frozen.kind} card is frozen</p> : null}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Amount item={item} />
        {canPay(state, item) || canArrive(item) ? (
          <Button size="sm" variant={late ? "default" : "outline"} className="relative" onClick={onPay}>
            {WAYS[item.recurring.kind]}
            <span className="sr-only"> for {item.recurring.name}</span>
          </Button>
        ) : null}
      </div>
    </li>
  )
}

/** One that is done with: a line, and quiet. */
function DoneRow({ item }: { item: Occurrence }) {
  return (
    <li className={cn(ROW, "py-1.5 text-muted-foreground pointer-coarse:py-3")}>
      <span aria-hidden className="grid w-10 shrink-0 place-items-center">
        <Check className="size-4" strokeWidth={1.75} />
      </span>
      <p className="flex min-w-0 flex-1 items-baseline gap-2 text-sm">
        <Name item={item} />
        <span className="shrink-0 text-xs">{formatDate(item.paidBy?.date ?? item.due)}</span>
      </p>
      <Amount item={item} />
    </li>
  )
}

/** What the month holds, the late ones first and the paid ones last, or only what is on the day chosen. */
export function BillList({
  month,
  day,
  items,
  onShowAll,
  ...props
}: Omit<PanelProps, "title"> & {
  month: string
  day: string | null
  /** Everything in the month and, when that is this one, what is late from before. */
  items: Occurrence[]
  onShowAll: () => void
}) {
  const state = useAppState()
  const shown = day ? items.filter((item) => item.due === day) : items
  const groups = [
    { title: "Overdue", items: shown.filter((item) => item.status === "overdue") },
    { title: "Coming up", items: shown.filter((item) => item.status !== "overdue" && item.status !== "paid") },
    { title: "Paid", items: shown.filter((item) => item.status === "paid") },
  ].filter((group) => group.items.length)
  const next = items.find((item) => day && item.due > day && item.status !== "paid")

  return (
    <Panel
      title={<span aria-live="polite">{day ? formatDate(day, "long") : `All of ${formatDate(month, "month")}`}</span>}
      actions={
        day ? (
          <Button
            variant="ghost"
            className="-me-2.5 text-muted-foreground"
            onClick={onShowAll}
          >
            Show all
          </Button>
        ) : null
      }
      {...props}
    >
      <div className="-mb-2 flex flex-col gap-5">
        {groups.map((group) => (
          <div key={group.title}>
            {day ? null : <h3 className="mb-1 text-xs font-medium text-muted-foreground">{group.title}</h3>}
            <ul>
              {group.items.map((item) =>
                item.status === "paid" && !day ? (
                  <DoneRow key={item.id} item={item} />
                ) : (
                  <Row
                    key={item.id}
                    item={item}
                    mark={day ? <CategoryMark category={item.recurring.category} /> : <Day item={item} />}
                    onPay={() => pay(state, item)}
                  />
                )
              )}
            </ul>
          </div>
        ))}
        {groups.length ? null : (
          <p className="pb-2 text-sm text-muted-foreground">
            {day ? "Nothing on this day." : `Nothing in ${formatDate(month, "month")}.`}
            {next ? ` Next is ${next.recurring.name}, on ${formatDate(next.due)}.` : ""}
          </p>
        )}
      </div>
    </Panel>
  )
}
