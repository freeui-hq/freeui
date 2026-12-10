"use client"

import { SpendingBreakdown } from "@/components/spending-breakdown"
import { CURRENCY, LOCALE } from "@/lib/config"
import { lastMonth, spendingByCategory } from "@/lib/finance/spending"
import { formatDate } from "@/lib/format"
import { anchor, transactionsPath } from "@/lib/paths"
import { useAppState } from "@/lib/store"

/** What last month's money went on, each category the way to its transactions. */
export function Spending() {
  const state = useAppState()
  const month = lastMonth(state)
  return (
    <SpendingBreakdown
      categories={spendingByCategory(state).map((category) => ({
        ...category,
        href: anchor(transactionsPath({ category: category.label, month })),
      }))}
      period={formatDate(month, "month")}
      className="content-start"
      currency={CURRENCY}
      locale={LOCALE}
    />
  )
}
