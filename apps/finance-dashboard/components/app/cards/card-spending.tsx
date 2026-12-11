"use client"

import Link from "next/link"

import { Bar } from "@/components/app/accounts/bar"
import { CategoryMark } from "@/components/app/category-mark"
import { Panel } from "@/components/app/panel"
import { NumberTicker } from "@/components/ui/number-ticker"
import { firstMonth } from "@/lib/finance/planning"
import { costOf, inMonth, lastMonth, spendingByCategory, thisMonth } from "@/lib/finance/spending"
import type { Card, Transaction } from "@/lib/finance/types"
import { formatDate, formatMoney, tickerMoney } from "@/lib/format"
import { transactionsPath } from "@/lib/paths"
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
          <NumberTicker value={costOf(inMonth(charges, thisMonth(state)))} {...tickerMoney} />
        </p>
        {firstMonth(state) < thisMonth(state) ? (
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="tabular-nums">{formatMoney(costOf(inMonth(charges, lastMonth(state))))}</span> in all of{" "}
            {formatDate(lastMonth(state), "month")}
          </p>
        ) : null}
      </div>
      {categories.length ? (
        <ul className="-mx-2.5 -mb-2 flex flex-col">
          {categories.map(({ id, label, amount }) => (
            <li key={id}>
              <Link
                href={transactionsPath({ category: label, account: card.account, month: thisMonth(state) })}
                className="flex items-center gap-3.5 rounded-xl px-2.5 py-2 transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <CategoryMark category={label} />
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-4 text-sm">
                    <span className="truncate font-medium">{label}</span>
                    <span className="tabular-nums">{formatMoney(amount)}</span>
                  </span>
                  <Bar value={amount / largest} className="mt-2" />
                </span>
              </Link>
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
