"use client"

import Link from "next/link"
import { ArrowLeftRight, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { NumberTicker } from "@/components/ui/number-ticker"
import { LeftADay } from "@/components/app/budgets/left-a-day"
import { Panel } from "@/components/app/panel"
import { openDialog } from "@/lib/dialogs"
import { canMove } from "@/lib/finance/balances"
import { nextPay, upcomingBills } from "@/lib/finance/bills"
import { sum } from "@/lib/finance/money"
import { leftToSpend } from "@/lib/finance/planning"
import { spentIn, thisMonth } from "@/lib/finance/spending"
import { formatDate, formatMoney, formatWhole, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

/** What the budgets leave for the rest of the month, and what is coming before the next pay. */
export function LeftToSpend({ className }: { className?: string }) {
  const state = useAppState()
  const isPlanned = Object.keys(state.limits).length > 0
  const total = leftToSpend(state)
  const { limit, spent, setAside, left } = total
  const month = formatDate(thisMonth(state), "month")
  const part = (amount: number) => `${limit === 0 ? 100 : Math.min(1, amount / limit) * 100}%`

  const pay = nextPay(state)
  const bills = upcomingBills(state).filter((bill) => !pay || bill.due < pay.due)
  const all = spentIn(state.transactions, thisMonth(state))
  if (!isPlanned && !all && !pay && !bills.length) return null

  return (
    <Panel title={`${isPlanned ? "Left to spend" : "Spent"} in ${month}`} className={className}>
      {isPlanned ? (
        <div>
          <p className={cn("text-3xl font-semibold tracking-tight", left < 0 && "text-destructive")}>
            <NumberTicker value={left} {...tickerMoney} />
          </p>
          <p className="mt-1 text-sm text-pretty text-muted-foreground">
            <LeftADay {...total} />
          </p>
          <div
            role="meter"
            aria-label={`Spent in ${month}`}
            aria-valuemin={0}
            aria-valuemax={limit}
            aria-valuenow={Math.min(spent, limit)}
            aria-valuetext={`${formatMoney(spent)} of ${formatMoney(limit)} spent`}
            className="relative mt-4 h-2.5 overflow-hidden rounded-full bg-muted *:absolute *:inset-y-0 *:start-0 *:rounded-full"
          >
            {/* What the bills will take, paler, on from what is spent. */}
            {left < 0 ? null : <div className="bg-primary/30" style={{ width: part(spent + setAside) }} />}
            <div className={left < 0 ? "bg-destructive" : "bg-primary"} style={{ width: part(spent) }} />
          </div>
          <p className="mt-2 flex justify-between gap-4 text-xs text-muted-foreground tabular-nums">
            <span>{formatMoney(spent)} spent</span>
            <span>{formatWhole(limit)} budgeted</span>
          </p>
        </div>
      ) : (
        <div>
          <p className="text-3xl font-semibold tracking-tight">
            <NumberTicker value={all} {...tickerMoney} />
          </p>
          <p className="mt-1 text-sm text-pretty text-muted-foreground">
            <Link href="/budgets" className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              Set limits
            </Link>
            , and what is left of them shows here.
          </p>
        </div>
      )}

      <dl className="mt-auto grid gap-2.5 border-t pt-4 text-sm empty:border-t-0">
        {pay ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Pay on {formatDate(pay.due)}</dt>
            <dd className="font-medium text-positive tabular-nums">+{formatMoney(pay.amount)}</dd>
          </div>
        ) : null}
        {bills.length ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              {bills.length === 1 ? "1 bill" : `${bills.length} bills`} {pay ? "before then" : "in the next 30 days"}
            </dt>
            <dd className="font-medium tabular-nums">{formatMoney(-sum(bills.map((bill) => bill.amount)))}</dd>
          </div>
        ) : null}
      </dl>

      <div className="grid auto-cols-fr grid-flow-col gap-2">
        <Button size="lg" onClick={() => openDialog({ kind: "transaction" })}>
          <Plus data-icon="inline-start" /> Transaction
        </Button>
        {canMove(state) ? (
          <Button size="lg" variant="outline" onClick={() => openDialog({ kind: "transfer" })}>
            <ArrowLeftRight data-icon="inline-start" /> Move money
          </Button>
        ) : null}
      </div>
    </Panel>
  )
}
