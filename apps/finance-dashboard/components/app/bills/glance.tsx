"use client"

import * as React from "react"

import { NumberTicker } from "@/components/ui/number-ticker"
import { yearlyCost } from "@/lib/finance/bills"
import { cents } from "@/lib/finance/money"
import { billTotals } from "@/lib/finance/planning"
import { thisMonth } from "@/lib/finance/spending"
import { formatDate, formatMoney, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

function Figure({
  label,
  value,
  late = false,
  children,
}: {
  label: string
  value: number
  late?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col bg-card p-4 sm:p-5">
      <dt className="py-1.5 text-sm text-muted-foreground">{label}</dt>
      <dd className={cn("text-xl font-semibold tracking-tight sm:text-2xl", late && "text-destructive")}>
        <NumberTicker value={value} {...tickerMoney} />
      </dd>
      <dd className="mt-1 text-xs text-pretty text-muted-foreground">{children}</dd>
    </div>
  )
}

/** What a month's bills come to, and what they all come to in a year. */
export function Glance({ month }: { month: string }) {
  const state = useAppState()
  const { count, toPay, overdue, paid } = billTotals(state, month)
  const name = formatDate(month, "month")
  const now = thisMonth(state)
  const bills = yearlyCost(state, "bill")
  const subscriptions = yearlyCost(state, "subscription")
  const [late, ...others] = overdue.bills
  /** "2 of December's 9 bills" */
  const outOf = (some: number) =>
    count === 1 ? `${name}'s only bill` : `${some === count ? "" : `${some} of `}${name}'s ${count} bills`

  return (
    <section aria-label={`${name}'s bills`} className="overflow-hidden rounded-2xl border bg-border shadow-xs">
      <dl className="grid grid-cols-2 gap-px @2xl:grid-cols-4">
        <Figure label="Still to pay" value={toPay.amount}>
          {toPay.bills.length ? outOf(toPay.bills.length) : `Nothing ${month < now ? "left from" : "more in"} ${name}`}
        </Figure>
        <Figure label="Overdue" value={overdue.amount} late={overdue.amount > 0}>
          {late
            ? `${late.recurring.name}${others.length ? ` and ${others.length} more` : ""}`
            : month === now
              ? "Nothing is late"
              : `Nothing from ${name}`}
        </Figure>
        <Figure label="Paid" value={paid.amount}>
          {paid.bills.length ? outOf(paid.bills.length) : `Nothing ${month < now ? "in" : "yet in"} ${name}`}
        </Figure>
        <Figure label="A year of bills" value={cents(bills + subscriptions)}>
          <span className="tabular-nums">{formatMoney(subscriptions)}</span> in subscriptions
        </Figure>
      </dl>
    </section>
  )
}
