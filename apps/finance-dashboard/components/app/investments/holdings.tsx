"use client"

import Link from "next/link"

import { Panel } from "@/components/app/panel"
import { DataTable, type Column } from "@/components/ui/data-table"
import { Sparkline } from "@/components/ui/sparkline"
import { LOCALE } from "@/lib/config"
import { closedOn } from "@/lib/finance/investments"
import { positions, type Position } from "@/lib/finance/portfolio"
import { portfolioMoves, ranked, type Move } from "@/lib/finance/prices"
import { formatDate, formatMoney, formatNumber, formatPercent, formatSigned } from "@/lib/format"
import { useAppState } from "@/lib/store"

import { Moved } from "./moved"

const pageOf = (position: Position) => `/investments/${position.symbol.toLowerCase()}`

const columnsFor = (day: string): Column<Position>[] => [
  {
    id: "name",
    header: "Holding",
    sortValue: (position) => position.name,
    cell: (position) => (
      <Link
        href={pageOf(position)}
        className="-mx-2 -my-1 block rounded-md px-2 py-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 max-sm:whitespace-normal"
      >
        <span className="block font-medium">{position.name}</span>
        <span className="block text-xs text-muted-foreground">
          {position.symbol}, <span className="tabular-nums">{formatNumber(position.shares)}</span> shares
        </span>
      </Link>
    ),
  },
  {
    id: "trend",
    header: "Trend",
    className: "@max-[44rem]:hidden",
    cell: (position) => <Sparkline values={position.history} color="var(--chart-1)" className="h-7 w-16" />,
  },
  {
    id: "price",
    header: "Price",
    align: "end",
    hideBelow: "sm",
    sortValue: (position) => position.price,
    cell: (position) => formatMoney(position.price),
  },
  {
    id: "today",
    header: day,
    align: "end",
    sortValue: (position) => position.dayChange,
    cell: (position) => <Moved percent={position.dayChange} />,
  },
  {
    id: "value",
    header: "Value",
    align: "end",
    sortValue: (position) => position.value,
    cell: (position) => (
      <>
        <span className="block font-medium">{formatMoney(position.value)}</span>
        <span className="block text-xs text-muted-foreground">
          {formatPercent(position.weight)}
          <span className="max-sm:sr-only"> of portfolio</span>
        </span>
      </>
    ),
  },
  {
    id: "gain",
    header: "Gain",
    align: "end",
    hideBelow: "sm",
    sortValue: (position) => position.gain,
    cell: (position) => (
      <>
        <span className="block">{formatSigned(position.gain)}</span>
        <Moved percent={position.gainPercent} className="text-xs" />
      </>
    ),
  },
]

/** What is owned, each row the way to its page, under how it did today and since it was bought. */
export function Holdings() {
  const state = useAppState()
  const { today, allTime } = portfolioMoves(state)
  const closed = closedOn(state)
  const day = closed ? formatDate(closed) : "Today"
  return (
    <Panel title="Holdings">
      <dl className="flex flex-col gap-3 text-sm @2xl:gap-2">
        <Standing term={day} move={today} by="dayChange" />
        <Standing term="All time" move={allTime} by="gainPercent" />
      </dl>
      <DataTable
        caption="Holdings"
        columns={columnsFor(day)}
        rows={positions(state)}
        getRowId={(position) => position.symbol}
        defaultSort={{ id: "value", direction: "desc" }}
        pageSize={Number.POSITIVE_INFINITY}
        pinFirstColumn
        empty="Nothing owned yet."
        locale={LOCALE}
        // Anywhere on a row leads where its name does, unless some of it was being selected.
        onClick={(event) => {
          const target = event.target as Element
          if (target.closest("a, button") || getSelection()?.isCollapsed === false) return
          target.closest("tbody tr")?.querySelector("a")?.click()
        }}
        // Flush with the card, whose padding the outer columns keep. Below sm the last one shown is Value.
        className="-mx-5 -mb-5 rounded-none rounded-b-2xl border-x-0 border-b-0 [&_tbody_tr]:cursor-pointer [&_tr>:first-child]:ps-5 [&_tr>:last-child]:pe-5 max-sm:[&_tr>:nth-last-child(2)]:pe-5"
      />
    </Panel>
  )
}

/** One line: how all of it moved, then what did best and worst. */
function Standing({ term, move, by }: { term: string; move: Move; by: "dayChange" | "gainPercent" }) {
  const state = useAppState()
  const order = ranked(state, by)
  const ends = order.length > 1 ? [order[0]!, order.at(-1)!] : order
  return (
    <div className="grid gap-x-6 gap-y-1 @md:grid-cols-2 @2xl:grid-cols-[1.2fr_1fr_1fr]">
      <dt className="flex gap-2 @max-md:justify-between @md:col-span-2 @2xl:col-span-1">
        <span className="text-muted-foreground">{term}</span> <Moved {...move} />
      </dt>
      {ends.map((position, i) => (
        <dd key={position.symbol} className="flex gap-2 @max-md:justify-between">
          <span className="min-w-0 truncate">
            <span className="text-muted-foreground">{i === 0 ? "Best" : "Worst"}</span> {position.name}
          </span>
          <Moved percent={position[by]} />
        </dd>
      ))}
    </div>
  )
}
