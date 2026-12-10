"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { SpendingBreakdown } from "@/components/spending-breakdown"
import { CURRENCY, LOCALE } from "@/lib/config"
import { lastMonth, spendingByCategory } from "@/lib/finance/spending"
import { formatDate } from "@/lib/format"
import { transactionsPath } from "@/lib/paths"
import { useAppState } from "@/lib/store"

/** What last month's money went on, each category the way to its transactions. */
export function Spending() {
  const state = useAppState()
  const router = useRouter()
  const month = lastMonth(state)
  const categories = spendingByCategory(state)

  // The rows can be focused and have names, "Dining, $348.97, 8% of spending", but lead nowhere by themselves.
  function open(event: React.SyntheticEvent) {
    const name = (event.target as Element).closest("li")?.getAttribute("aria-label")
    const chosen = categories.find(({ label }) => name?.startsWith(`${label}, `))
    if (chosen) router.push(transactionsPath({ category: chosen.label, month }))
  }

  return (
    <div
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === "Enter") open(event)
      }}
      className="grid min-w-0 [&_li]:cursor-pointer"
    >
      <SpendingBreakdown
        categories={categories}
        period={formatDate(month, "month")}
        description={categories.length ? "Choose one for its transactions." : undefined}
        className="content-start"
        currency={CURRENCY}
        locale={LOCALE}
      />
    </div>
  )
}
