"use client"

import { useRouter } from "next/navigation"

import { PageHeader } from "@/components/app/page-header"
import { Panel } from "@/components/app/panel"
import { ViewAll } from "@/components/app/view-all"
import { CashFlowChart } from "@/components/cash-flow-chart"
import { PortfolioPerformance } from "@/components/portfolio-performance"
import { SpendingBreakdown } from "@/components/spending-breakdown"
import { UpcomingBills } from "@/components/upcoming-bills"
import { Watchlist } from "@/components/watchlist"
import { CURRENCY, LOCALE } from "@/lib/config"
import { upcomingBills } from "@/lib/finance/bills"
import { allocation, portfolioHistory, watchlist } from "@/lib/finance/investments"
import { cashFlow, lastMonth, spendingByCategory } from "@/lib/finance/spending"
import { formatDate } from "@/lib/format"
import { useAppState } from "@/lib/store"

import { AccountTiles } from "./account-tiles"
import { AttentionList } from "./attention-list"
import { GoalsCard } from "./goals-card"
import { LeftToSpend } from "./left-to-spend"
import { NetWorth } from "./net-worth"
import { RecentTransactions } from "./recent-transactions"

const money = { currency: CURRENCY, locale: LOCALE }

/** As many transactions as stand as tall as the bills beside them, 56px each to their 75px. */
const asTallAs = (bills: number) => Math.max(8, Math.floor((bills * 75 + 80) / 56))

/**
 * The overview: what everything comes to, what needs doing, every account, then where the money
 * came from and went, what is due and what it is being saved for.
 */
export function Overview() {
  const router = useRouter()
  const state = useAppState()
  const months = cashFlow(state)
  const bills = upcomingBills(state).map(({ id, recurring, due, amount, status }) => ({
    id,
    name: recurring.name,
    due,
    amount,
    ...(status === "scheduled" ? { status } : {}),
  }))

  return (
    <div className="@container/overview flex flex-col gap-6">
      <PageHeader
        title={`Welcome back, ${state.profile.name.split(" ")[0]}`}
        description={`Here is your money on ${formatDate(state.today, "long")}.`}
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
          {months.some(({ income, spending }) => income || spending) ? (
            <CashFlowChart
              months={months}
              description="Every account, by month"
              // Blue beside the spending's orange, rather than the green of money that comes in.
              className="flex-1 [--positive:initial]"
              {...money}
            />
          ) : (
            <Panel title="Cash flow" className="flex-1">
              <p className="text-sm text-pretty text-muted-foreground">
                What comes in and goes out each month shows here, once there has been a whole one.
              </p>
            </Panel>
          )}
          <GoalsCard />
        </div>
        <SpendingBreakdown
          categories={spendingByCategory(state)}
          period={formatDate(lastMonth(state), "month")}
          className="content-start"
          {...money}
        />
        {/* Where nothing is beside them, eight will do. */}
        <RecentTransactions
          count={asTallAs(bills.length)}
          className="@max-5xl/overview:[&_li:nth-child(n+9)]:hidden"
        />
        <UpcomingBills
          bills={bills}
          today={state.today}
          actions={<ViewAll href="/bills" what="bills" />}
          {...money}
        />
        {state.holdings.length ? (
          <PortfolioPerformance
            history={portfolioHistory(state)}
            allocation={allocation(state)}
            title="Investments"
            actions={<ViewAll href="/investments" what="investments" />}
            {...money}
          />
        ) : (
          <Panel title="Investments" actions={<ViewAll href="/investments" what="investments" />}>
            <p className="text-sm text-pretty text-muted-foreground">
              What you own shows here, with what it is worth and how it is doing.
            </p>
          </Panel>
        )}
        <Watchlist
          items={watchlist(state)}
          description="At today's close"
          onNavigate={(href) => router.push(href)}
          {...money}
        />
      </div>
    </div>
  )
}
