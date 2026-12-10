"use client"

import { Bar } from "@/components/app/accounts/bar"
import { CategoryMark } from "@/components/app/category-mark"
import { Panel } from "@/components/app/panel"
import { NumberTicker } from "@/components/ui/number-ticker"
import { costOf, inMonth, lastMonth, spendingByCategory, thisMonth } from "@/lib/finance/spending"
import type { Card, Transaction } from "@/lib/finance/types"
import { formatDate, formatMoney, moneyOptions } from "@/lib/format"
import { useAppState } from "@/lib/store"

/** What a card spent this month, and on what. */
export function CardSpending({ card, charges }: { card: Card; charges: Transaction[] }) {
  const state = useAppState()
  const categories = spendingByCategory({ ...state, transactions: charges }, thisMonth(state))
    .filter((category) => category.amount > 0)
    .sort((a, b) => b.amount - a.amount)
  const largest = categories[0]?.amount ?? 0

  return (
    <Panel title={`Spent in ${formatDate(thisMonth(state), "month")}`}>
      <div>
        <p className="text-3xl font-semibold tracking-tight">
          <NumberTicker value={costOf(inMonth(charges, thisMonth(state)))} format={moneyOptions} />
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          <span className="tabular-nums">{formatMoney(costOf(inMonth(charges, lastMonth(state))))}</span> in all of{" "}
          {formatDate(lastMonth(state), "month")}
        </p>
      </div>
      {categories.length ? (
        <ul className="flex flex-col gap-4">
          {categories.map(({ id, label, amount }) => (
            <li key={id} className="flex items-center gap-3.5">
              <CategoryMark category={label} />
              <div className="min-w-0 flex-1">
                <p className="flex justify-between gap-4 text-sm">
                  <span className="truncate font-medium">{label}</span>
                  <span className="tabular-nums">{formatMoney(amount)}</span>
                </p>
                <Bar value={amount / largest} className="mt-2" />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          {card.frozen ? "It is frozen, so shops and subscriptions cannot charge it." : "Nothing charged to it yet."}
        </p>
      )}
    </Panel>
  )
}
