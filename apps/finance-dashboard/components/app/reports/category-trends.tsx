"use client"

import Link from "next/link"

import { CategoryMark } from "@/components/app/category-mark"
import { Change } from "@/components/app/change"
import { Panel } from "@/components/app/panel"
import { changeBetween } from "@/lib/finance/money"
import { before, trends, type Period } from "@/lib/finance/reports"
import { formatMoney, formatPeriod, formatWhole } from "@/lib/format"
import { transactionsPath } from "@/lib/paths"
import { useAppState } from "@/lib/store"

import { MonthBars } from "./month-bars"
import { periodBefore } from "./period"

/** A small chart for each category there is anything in: what it came to, how that changed, and its twelve months. */
export function CategoryTrends({ period }: { period: Period }) {
  const state = useAppState()
  const earlier = before(state, period)
  const all = trends(state, period).filter(({ total, months }) => total > 0 || months.some(({ value }) => value !== 0))
  return (
    <Panel
      title="Categories over time"
      description={
        <span className="block text-pretty">
          {`${formatPeriod(period)}${earlier ? `, against ${periodBefore(period)}` : ""}.`}
        </span>
      }
    >
      <ul className="grid grid-cols-2 gap-x-6 gap-y-8 @xl:grid-cols-3 @4xl:gap-x-10">
        {all.map(({ category, total, previous, months }) => (
          <li key={category} className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-col gap-x-3 @4xl:flex-row @4xl:items-center print:flex-row print:items-center">
              <CategoryMark category={category} className="@max-4xl:hidden" />
              <h3 className="flex min-w-0 flex-1 text-sm font-medium">
                <Link
                  href={transactionsPath({ category, ...period })}
                  className="min-w-0 rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <span className="block truncate">{category}</span>
                </Link>
              </h3>
              <div className="@4xl:text-end print:text-end">
                <p className="text-lg font-semibold tracking-tight tabular-nums">{formatMoney(total)}</p>
                {previous === null ? null : (
                  <p className="flex text-xs text-muted-foreground @4xl:justify-end print:justify-end">
                    {previous === 0 && total > 0 ? (
                      "New"
                    ) : (
                      <Change value={changeBetween(previous, total)} goodWhen="down" />
                    )}
                  </p>
                )}
              </div>
            </div>
            <MonthBars
              months={months}
              period={period}
              label={`${category} by month`}
              format={formatWhole}
              className="h-16"
            />
          </li>
        ))}
      </ul>
    </Panel>
  )
}
