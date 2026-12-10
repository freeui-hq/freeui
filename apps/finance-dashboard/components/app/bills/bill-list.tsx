"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { CategoryMark } from "@/components/app/category-mark"
import { Panel, type PanelProps } from "@/components/app/panel"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast-stack"
import { attention } from "@/lib/finance/attention"
import { accountName } from "@/lib/finance/balances"
import { dayOfMonth } from "@/lib/finance/dates"
import { canPay } from "@/lib/finance/planning"
import type { Occurrence, State } from "@/lib/finance/types"
import { formatDate, formatMoney } from "@/lib/format"
import { payBill, useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { amountOf, lookOf, standingOf } from "./standing"

function pay(state: State, bill: Occurrence) {
  const undo = payBill(bill)
  toast(`Paid ${bill.recurring.name}`, {
    description: (
      <>
        <span className="tabular-nums">{formatMoney(bill.amount)}</span> from {accountName(state, bill.recurring.account).toLowerCase()}.
      </>
    ),
    type: "success",
    action: { label: "Undo", onClick: undo },
  })
}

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
      <span className="text-[0.625rem] font-medium uppercase">{formatDate(item.due, "weekday")}</span>
      <span className="mt-1 text-sm font-semibold">{dayOfMonth(item.due)}</span>
    </span>
  )
}

/** One bill: how it stands, what it comes to, and a way to pay it when it waits for one. */
function Row({
  item,
  mark,
  note,
  onPay,
}: {
  item: Occurrence
  mark: React.ReactNode
  note: string | undefined
  onPay: () => void
}) {
  const state = useAppState()
  const late = item.status === "overdue"
  return (
    <li className="flex items-center gap-3.5 py-2">
      {mark}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.recurring.name}</p>
        <p className={cn("mt-0.5 text-xs", late ? "font-medium text-destructive" : "text-muted-foreground")}>
          {standingOf(item, state.today)}
        </p>
        {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Amount item={item} />
        {canPay(state, item) ? (
          <Button size="sm" variant={late ? "default" : "outline"} onClick={onPay}>
            Pay now<span className="sr-only"> for {item.recurring.name}</span>
          </Button>
        ) : null}
      </div>
    </li>
  )
}

/** One that is done with: a line, and quiet. */
function DoneRow({ item }: { item: Occurrence }) {
  return (
    <li className="flex items-center gap-3.5 py-1.5 text-muted-foreground">
      <span aria-hidden className="grid w-10 shrink-0 place-items-center">
        <Check className="size-4" strokeWidth={1.75} />
      </span>
      <p className="min-w-0 flex-1 truncate text-sm">
        {item.recurring.name}
        <span className="ms-2 text-xs">{formatDate(item.paidBy?.date ?? item.due)}</span>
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
  /** Everything in the month. */
  items: Occurrence[]
  onShowAll: () => void
}) {
  const state = useAppState()
  const list = React.useRef<HTMLDivElement>(null)
  // A button that goes away with what it does leaves the focus to the list.
  const focusList = () => list.current?.focus()

  // Why a late one is late, when it is the card.
  const notes = new Map(
    attention(state).flatMap((each): [string, string][] =>
      each.kind === "overdue" && each.frozenCard ? [[each.bill.id, `Your ${each.frozenCard.kind} card is frozen`]] : []
    )
  )
  const shown = day ? items.filter((item) => item.due === day) : items
  const groups = [
    { title: "Overdue", items: shown.filter((item) => item.status === "overdue") },
    { title: "Coming up", items: shown.filter((item) => item.status === "due" || item.status === "scheduled") },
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
            onClick={() => {
              onShowAll()
              focusList()
            }}
          >
            Show all
          </Button>
        ) : null
      }
      {...props}
    >
      <div ref={list} tabIndex={-1} className="-mb-2 flex flex-col gap-5 outline-none">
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
                    note={notes.get(item.id)}
                    onPay={() => {
                      pay(state, item)
                      focusList()
                    }}
                  />
                )
              )}
            </ul>
          </div>
        ))}
        {groups.length ? null : (
          <p className="pb-2 text-sm text-muted-foreground">
            Nothing on this day.
            {next ? ` Next is ${next.recurring.name}, on ${formatDate(next.due)}.` : ""}
          </p>
        )}
      </div>
    </Panel>
  )
}
