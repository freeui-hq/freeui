"use client"

import { SpendingBreakdown } from "@/components/spending-breakdown"
import { CURRENCY, LOCALE } from "@/lib/config"
import { addMonths } from "@/lib/finance/dates"
import { monthBehind, spendingByCategory } from "@/lib/finance/spending"
import { formatDate } from "@/lib/format"
import { anchor, transactionsPath } from "@/lib/paths"
import { useAppState } from "@/lib/store"

/** What last month's money went on or, in the first one, this month's. Each category is the way to its transactions. */
export function Spending() {
  const state = useAppState()
  const month = monthBehind(state)
  const categories = spendingByCategory(state, month)
  if (!categories.length) return null
  return (
    <SpendingBreakdown
      categories={categories.map((category) => ({
        ...category,
        href: anchor(transactionsPath({ category: category.label, month })),
      }))}
      top={5}
      rest={{ href: anchor(transactionsPath({ month })) }}
      heads={{
        label: "Category",
        amount: "Spent",
        share: "Share",
        change: `Against ${formatDate(addMonths(month, -1), "month")}`,
      }}
      period={formatDate(month, "month")}
      className="flex-1"
      currency={CURRENCY}
      locale={LOCALE}
    />
  )
}
