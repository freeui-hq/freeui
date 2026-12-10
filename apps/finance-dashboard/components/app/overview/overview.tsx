"use client"

import { useRouter } from "next/navigation"

import { PageHeader } from "@/components/app/page-header"
import { ViewAll } from "@/components/app/view-all"
import { CashFlowChart } from "@/components/cash-flow-chart"
import { PortfolioPerformance } from "@/components/portfolio-performance"
import { SpendingBreakdown } from "@/components/spending-breakdown"
import { UpcomingBills } from "@/components/upcoming-bills"
import { Watchlist } from "@/components/watchlist"
import { CURRENCY, LOCALE, TODAY } from "@/lib/config"
import { upcomingBills } from "@/lib/finance/bills"
import { allocation, portfolioHistory, watchlist } from "@/lib/finance/investments"
import { cashFlow, LAST_MONTH, spendingByCategory } from "@/lib/finance/spending"
import { formatDate } from "@/lib/format"
import { useStore } from "@/lib/store"

import { AccountTiles } from "./account-tiles"
import { AttentionList } from "./attention-list"
import { GoalsCard } from "./goals-card"
import { LeftToSpend } from "./left-to-spend"
import { NetWorth } from "./net-worth"
import { RecentTransactions } from "./recent-transactions"

const money = { currency: CURRENCY, locale: LOCALE }

/**
 * The overview: what everything comes to, what needs doing, every account, then where the money
 * came from and went, what is due and what it is being saved for.
 */
export function Overview() {
  const router = useRouter()
  const transactions = useStore("transactions")
  const limits = useStore("limits")
  const profile = useStore("profile")
  const lastMonth = formatDate(LAST_MONTH, "month")
  const bills = upcomingBills(transactions).map(({ id, recurring, due, amount, status }) => ({
    id,
    name: recurring.name,
    due,
    amount,
    ...(status === "scheduled" ? { status } : {}),
  }))

  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader
        title={`Welcome back, ${profile.name.split(" ")[0]}`}
        description={`Here is your money on ${formatDate(TODAY, "long")}.`}
      />

      {/* A wide column beside a 22rem one, all the way down the page. */}
      <div className="grid gap-4 @5xl:grid-cols-[minmax(0,1fr)_22rem]">
        <NetWorth />
        <LeftToSpend />
      </div>

      <AttentionList />
      <AccountTiles />

      <div className="grid gap-4 @5xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <CashFlowChart
            months={cashFlow(transactions)}
            description="Every account, by month"
            className="flex-1"
            {...money}
          />
          <GoalsCard />
        </div>
        <SpendingBreakdown
          categories={spendingByCategory({ transactions, limits })}
          period={lastMonth}
          className="content-start"
          {...money}
        />
        <RecentTransactions count={8} />
        <UpcomingBills
          bills={bills}
          today={TODAY}
          actions={<ViewAll href="/bills" what="bills" />}
          {...money}
        />
        <PortfolioPerformance
          history={portfolioHistory}
          allocation={allocation()}
          title="Investments"
          actions={<ViewAll href="/investments" what="investments" />}
          {...money}
        />
        <Watchlist
          items={watchlist()}
          description="At today's close"
          onNavigate={(href) => router.push(href)}
          {...money}
        />
      </div>
    </div>
  )
}
