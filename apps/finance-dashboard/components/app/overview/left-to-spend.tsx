"use client"

import { ArrowLeftRight, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { NumberTicker } from "@/components/ui/number-ticker"
import { Panel } from "@/components/app/panel"
import { openDialog } from "@/lib/dialogs"
import { nextPayday, upcomingBills } from "@/lib/finance/bills"
import { sum } from "@/lib/finance/money"
import { recurring } from "@/lib/finance/sample/ledger"
import { leftToSpend, THIS_MONTH } from "@/lib/finance/spending"
import { formatDate, formatMoney, formatWhole, moneyOptions } from "@/lib/format"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

/** What the budgets leave for the rest of the month, and what is coming before the next pay. */
export function LeftToSpend({ className }: { className?: string }) {
  const transactions = useStore("transactions")
  const limits = useStore("limits")
  const { limit, spent, left, days, perDay } = leftToSpend({ transactions, limits })
  const month = formatDate(THIS_MONTH, "month")
  const used = limit === 0 ? 1 : Math.min(1, spent / limit)

  const pay = nextPayday()
  const salary = recurring.find((item) => item.kind === "income")!.amount
  const bills = upcomingBills(transactions).filter((bill) => bill.due < pay)

  return (
    <Panel title={`Left to spend in ${month}`} className={className}>
      <div>
        <p className={cn("text-3xl font-semibold tracking-tight", left < 0 && "text-destructive")}>
          <NumberTicker value={left} format={moneyOptions} />
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {left > 0 ? (
            <>
              <span className="tabular-nums">{formatMoney(perDay)}</span> a day for {days} days
            </>
          ) : (
            "Over what you planned for the month"
          )}
        </p>
        <div
          role="meter"
          aria-label={`Spent in ${month}`}
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={Math.min(spent, limit)}
          aria-valuetext={`${formatMoney(spent)} of ${formatMoney(limit)} spent`}
          className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted"
        >
          <div className={cn("h-full rounded-full", left < 0 ? "bg-destructive" : "bg-primary")} style={{ width: `${used * 100}%` }} />
        </div>
        <p className="mt-2 flex justify-between gap-4 text-xs text-muted-foreground tabular-nums">
          <span>{formatMoney(spent)} spent</span>
          <span>{formatWhole(limit)} budgeted</span>
        </p>
      </div>

      <dl className="mt-auto grid gap-2.5 border-t pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Pay on {formatDate(pay)}</dt>
          <dd className="font-medium text-positive tabular-nums">+{formatMoney(salary)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">
            {bills.length === 1 ? "1 bill" : `${bills.length} bills`} before then
          </dt>
          <dd className="font-medium tabular-nums">{formatMoney(-sum(bills.map((bill) => bill.amount)))}</dd>
        </div>
      </dl>

      <div className="grid grid-cols-2 gap-2">
        <Button size="lg" onClick={() => openDialog({ kind: "transaction" })}>
          <Plus data-icon="inline-start" /> Transaction
        </Button>
        <Button size="lg" variant="outline" onClick={() => openDialog({ kind: "transfer" })}>
          <ArrowLeftRight data-icon="inline-start" /> Move money
        </Button>
      </div>
    </Panel>
  )
}
