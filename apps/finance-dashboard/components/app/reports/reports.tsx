"use client"

import * as React from "react"
import { ArrowDownToLine, ChartNoAxesColumn, Plus, Printer } from "lucide-react"

import { Empty } from "@/components/app/empty"
import { PageHeader } from "@/components/app/page-header"
import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { useAddress } from "@/lib/address"
import { APP_NAME } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { monthOf } from "@/lib/finance/dates"
import { firstMonth } from "@/lib/finance/planning"
import { lastMonths, monthSoFar, reportCsv, totalsIn } from "@/lib/finance/reports"
import { lastMonth, thisMonth } from "@/lib/finance/spending"
import type { State } from "@/lib/finance/types"
import { formatDate, formatMoney, formatPeriod } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { CategoryTrends } from "./category-trends"
import { Kept } from "./kept"
import { Streams } from "./streams"
import { TopPlaces } from "./top-places"
import { YearByDay } from "./year-by-day"

/** The period shown until another is chosen, once there are as many months. */
const USUAL = "6"

/** The periods to choose from, each with a name short enough for a phone. One that goes no further back than another is left out. */
const periodsOf = (state: State) =>
  [
    { id: "this", label: "This month", short: formatDate(thisMonth(state), "shortMonth"), period: monthSoFar(state) },
    { id: "last", label: "Last month", short: formatDate(lastMonth(state), "shortMonth"), period: lastMonths(state, 1) },
    { id: "3", label: "3 months", short: "3M", period: lastMonths(state, 3) },
    { id: "6", label: "6 months", short: "6M", period: lastMonths(state, 6) },
    { id: "12", label: "12 months", short: "12M", period: lastMonths(state, 12) },
  ].filter(({ period: { from } }, i, all) => i === 0 || (from < all[i - 1]!.period.from && monthOf(from) >= firstMonth(state)))

/** Hands the browser a file to save. */
function save(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }))
  const link = document.createElement("a")
  link.href = url
  link.download = name
  link.click()
  // Safari is still reading it when the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const ABOUT = "Where it came from, and where it went."

/** Where the money came from and where it went, over a period to choose. */
export function Reports() {
  const state = useAppState()
  const periods = periodsOf(state)
  const [asked, ask] = useAddress()
  // Nothing is announced until the period changes: what the page shows on arrival is not news.
  const [changed, setChanged] = React.useState(false)
  // Until there is a month to look back on, there is only this one.
  const isFirst = periods.length === 1
  const called = (id: string | null) => periods.find((each) => each.id === id)
  const usual = called(USUAL) ?? periods.at(-1)!
  const { id, period } = called(asked.get("period")) ?? usual
  const { income, spending } = totalsIn(state.transactions, period)

  function exportCsv() {
    const name = `${APP_NAME.toLowerCase()}-${period.from}-to-${period.to}.csv`
    save(name, reportCsv(state.transactions, period))
    toast(`Exported ${formatPeriod(period)}`, { type: "success", description: `Saved as ${name}.` })
  }

  if (!state.transactions.length) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Reports" description={ABOUT} />
        <Empty
          icon={ChartNoAxesColumn}
          title="Nothing has come in or gone out yet"
          action={
            <Button size="lg" onClick={() => openDialog({ kind: "transaction" })}>
              <Plus data-icon="inline-start" /> Add a transaction
            </Button>
          }
        >
          Add what you are paid and what you spend, and see here where it comes from, and what becomes of it.
        </Empty>
      </div>
    )
  }

  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader
        title="Reports"
        description={ABOUT}
        actions={
          <>
            <SegmentedControl
              size="sm"
              aria-label="Period"
              value={id}
              onValueChange={(next) => {
                ask({ period: next === usual.id ? null : next })
                setChanged(true)
              }}
              options={periods.map(({ id: value, label, short }) => ({
                value,
                label: (
                  <>
                    <span aria-hidden className="sm:hidden">
                      {short}
                    </span>
                    <span className="max-sm:sr-only">{label}</span>
                  </>
                ),
              }))}
              className={cn("max-sm:w-full print:hidden max-sm:[&>button]:flex-1 max-sm:[&>button]:justify-center", isFirst && "hidden")}
            />
            <Button variant="outline" size="lg" className="max-sm:flex-1 print:hidden" onClick={() => window.print()}>
              <Printer data-icon="inline-start" /> Print
            </Button>
            <Button variant="outline" size="lg" className="max-sm:flex-1 print:hidden" onClick={exportCsv}>
              <ArrowDownToLine data-icon="inline-start" /> Export CSV
            </Button>
          </>
        }
      />
      <p role="status" className="sr-only">
        {changed ? `${formatPeriod(period)}: ${formatMoney(income)} came in and ${formatMoney(spending)} went out.` : ""}
      </p>

      <Streams period={period} />
      {isFirst ? null : (
        <>
          <YearByDay period={period} />
          <CategoryTrends period={period} />
        </>
      )}
      <div className="grid gap-4 @2xl:has-[>:nth-child(2)]:grid-cols-2">
        <TopPlaces period={period} />
        <Kept period={period} />
      </div>
    </div>
  )
}
