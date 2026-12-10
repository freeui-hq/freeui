"use client"

import * as React from "react"
import { flushSync } from "react-dom"

import { PageHeader } from "@/components/app/page-header"
import { late, occurrences } from "@/lib/finance/bills"
import { firstDay, monthOf } from "@/lib/finance/dates"
import { thisMonth } from "@/lib/finance/spending"
import { useAppState } from "@/lib/store"

import { BillList } from "./bill-list"
import { Calendar } from "./calendar"
import { Glance } from "./glance"

/** What is due, what is paid and what comes next: the month in figures, on a calendar and in a list. */
export function Bills() {
  const state = useAppState()
  // The day the calendar is on, which is also the month the page shows.
  const [day, setDay] = React.useState(state.today)
  const [chosen, setChosen] = React.useState<string | null>(null)
  const list = React.useRef<HTMLElement>(null)
  const month = monthOf(day)
  const items = occurrences(state, month)
  // What is late from a month before is still to pay in this one.
  const before = month === thisMonth(state) ? late(state).filter(({ due }) => due < firstDay(month)) : []

  function move(next: string) {
    setDay(next)
    if (monthOf(next) !== month) setChosen(null)
  }

  function choose(next: string | null) {
    flushSync(() => setChosen(next))
    // On a phone the list is under the calendar, and may be out of sight.
    if (next) list.current?.scrollIntoView({ block: "nearest" })
  }

  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader title="Bills" description="What is due, what is paid, and what comes next." />
      <div className="grid items-start gap-4 @5xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <Glance />
          <Calendar day={day} chosen={chosen} items={items} onMove={move} onChoose={choose} />
        </div>
        <BillList
          ref={list}
          month={month}
          day={chosen}
          items={[...before, ...items]}
          onShowAll={() => setChosen(null)}
          className="@5xl:sticky @5xl:top-20"
        />
      </div>
    </div>
  )
}
