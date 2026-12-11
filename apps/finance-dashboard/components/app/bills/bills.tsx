"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Banknote, House, Music, Plus } from "lucide-react"

import { Afloat, Empty } from "@/components/app/empty"
import { PageHeader } from "@/components/app/page-header"
import { Button } from "@/components/ui/button"
import { monthAsked, useAddress } from "@/lib/address"
import { openDialog } from "@/lib/dialogs"
import { late, occurrences } from "@/lib/finance/bills"
import { firstDay, isDay, monthOf } from "@/lib/finance/dates"
import { firstMonth, lastBillMonth } from "@/lib/finance/planning"
import { thisMonth } from "@/lib/finance/spending"
import { useAppState } from "@/lib/store"

import { BillList } from "./bill-list"
import { Calendar } from "./calendar"
import { Glance } from "./glance"

/** What is due, what is paid and what comes next: the month in figures, on a calendar and in a list. */
export function Bills() {
  const state = useAppState()
  const [asked, ask] = useAddress()
  const list = React.useRef<HTMLElement>(null)
  const now = thisMonth(state)
  const month = monthAsked(asked, firstMonth(state), lastBillMonth(state)) ?? now
  // The day that was chosen: the 28th, at /bills?day=28.
  const asksFor = `${month}-${asked.get("day")}`
  const chosen = isDay(asksFor) ? asksFor : null
  // The day the keyboard is on.
  const [on, setOn] = React.useState(state.today)
  const day = monthOf(on) === month ? on : (chosen ?? (month === now ? state.today : firstDay(month)))

  const items = occurrences(state, month)
  // What is late from a month before is still to pay in this one.
  const before = month === now ? late(state).filter(({ due }) => due < firstDay(month)) : []

  function move(next: string) {
    setOn(next)
    const to = monthOf(next)
    if (to !== month) ask({ day: null, month: to === now ? null : to })
  }

  function choose(next: string | null) {
    flushSync(() => ask({ day: next && next.slice(8) }))
    // On a phone the list is under the calendar, and may be out of sight.
    if (next) list.current?.scrollIntoView({ block: "nearest" })
  }

  const isEmpty = !state.recurring.length
  const add = (
    <Button size="lg" onClick={() => openDialog({ kind: "bill", bill: "bill" })}>
      <Plus data-icon="inline-start" /> Add a bill
    </Button>
  )

  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader
        title="Bills"
        description="What is due, what is paid, and what comes next."
        actions={isEmpty ? null : add}
      />
      <div className="grid items-start gap-4 @5xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {isEmpty ? null : <Glance month={month} />}
          <Calendar day={day} chosen={chosen} items={items} onMove={move} onChoose={choose} />
        </div>
        {isEmpty ? (
          <Empty
            drawing={<Afloat icons={[House, Banknote, Music]} />}
            title="No bills yet"
            action={add}
            // Before the calendar, where the two are one above the other.
            className="@max-5xl:order-first"
          >
            What comes every month shows here, each on its day: rent, subscriptions, and your pay.
          </Empty>
        ) : (
          <BillList
            ref={list}
            month={month}
            day={chosen}
            items={[...before, ...items]}
            onShowAll={() => choose(null)}
            className="@5xl:sticky @5xl:top-20"
          />
        )}
      </div>
    </div>
  )
}
