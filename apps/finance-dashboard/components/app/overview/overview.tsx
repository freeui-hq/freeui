"use client"

import { useRouter } from "next/navigation"

import { PageHeader } from "@/components/app/page-header"
import { ViewAll } from "@/components/app/view-all"
import { CashFlowChart } from "@/components/cash-flow-chart"
import { PortfolioPerformance } from "@/components/portfolio-performance"
import { UpcomingBills } from "@/components/upcoming-bills"
import { Watchlist } from "@/components/watchlist"
import { CURRENCY, LOCALE } from "@/lib/config"
import { upcomingBills } from "@/lib/finance/bills"
import { closedOn, watchlist } from "@/lib/finance/investments"
import { allocation, portfolioHistory } from "@/lib/finance/portfolio"
import { cashFlowSoFar } from "@/lib/finance/spending"
import { atClose, formatDate } from "@/lib/format"
import { anchor, billsPath, route } from "@/lib/paths"
import { useAppState } from "@/lib/store"

import { AccountTiles } from "./account-tiles"
import { AttentionList } from "./attention-list"
import { Beginning } from "./beginning"
import { GoalsCard } from "./goals-card"
import { LeftToSpend } from "./left-to-spend"
import { NetWorth } from "./net-worth"
import { NextSteps } from "./next-steps"
import { RecentTransactions } from "./recent-transactions"
import { Spending } from "./spending"

const money = { currency: CURRENCY, locale: LOCALE }

/** As many transactions as stand as tall as the bills beside them, 56px each to their 75px. */
const asTallAs = (bills: number) => Math.max(8, Math.floor((bills * 75 + 80) / 56))

/** A wide panel beside a 22rem one or, where there is only one of them, that one across the page. */
function Pair({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-4 not-has-[>:not(:empty)]:hidden @5xl:has-[>:not(:empty)+:not(:empty)]:grid-cols-[minmax(0,1fr)_22rem]">
      {children}
    </div>
  )
}

/** Panels one under another, on one side of a pair. */
const Stack = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-w-0 flex-col gap-4 empty:hidden">{children}</div>
)

/**
 * The overview: what everything comes to, what needs doing, every account, then where the money
 * came from and went, what is due and what it is being saved for. What there is nothing of yet is
 * left out, and said once, in what comes next.
 */
export function Overview() {
  const router = useRouter()
  const state = useAppState()
  const name = state.profile.name.split(" ")[0]
  if (!state.accounts.length) {
    return (
      <div className="@container/overview flex flex-col gap-6">
        <PageHeader title={`Welcome, ${name}`} />
        <Beginning />
      </div>
    )
  }

  const months = cashFlowSoFar(state)
  const bills = upcomingBills(state).map(({ id, recurring, due, amount, status }) => ({
    id,
    name: recurring.name,
    due,
    amount,
    href: anchor(billsPath(due)),
    ...(status === "scheduled" ? { status } : {}),
  }))
  const watched = watchlist(state)

  const flow = months.some(({ income, spending }) => income || spending) ? (
    <CashFlowChart
      months={months}
      description="Every account, by month"
      labels={{
        income: "Came in",
        spending: "Went out",
        net: "Kept",
        share: "of what came in",
        over: "more than came in",
        partial: "so far",
      }}
      // Not everyone can tell the green of good news from the sand of what went out, so what came in is blue.
      className="flex-1 *:data-[slot=bar-chart]:[--positive:initial]"
      {...money}
    />
  ) : null
  const recent = state.transactions.length ? (
    <RecentTransactions
      count={asTallAs(bills.length)}
      // Where nothing is beside them, eight will do, and on a phone five.
      className="@max-5xl/overview:[&_li:nth-child(n+9)]:hidden @max-xl/overview:[&_li:nth-child(n+6)]:hidden"
    />
  ) : null
  const due = bills.length ? (
    <UpcomingBills
      bills={bills}
      today={state.today}
      actions={<ViewAll href="/bills" what="bills" />}
      scheduledLabel="Pays itself"
      cents
      className="@max-xl/overview:[&_li:nth-child(n+5)]:hidden"
      {...money}
    />
  ) : null

  return (
    // The pairs are closer to each other than to the rest.
    <div className="@container/overview flex flex-col gap-6 [&>div.grid+div.grid]:-mt-2">
      <PageHeader
        title={`Welcome back, ${name}`}
        description={`Here is your money on ${formatDate(state.today, "long")}.`}
      />

      {/* First on a phone. It is here twice, so that the keyboard goes down the page as the eye does. */}
      <AttentionList className="@xl/overview:hidden" />
      <Pair>
        <NetWorth />
        <LeftToSpend />
      </Pair>

      <AttentionList className="@max-xl/overview:hidden" />
      <NextSteps />
      <AccountTiles />

      {/* Until there has been a whole month, what is under the cash flow and the spending moves up. */}
      <Pair>
        <Stack>
          {flow ?? recent}
          {state.goals.length ? <GoalsCard /> : null}
        </Stack>
        <Stack>
          <Spending />
          {flow ? null : due}
        </Stack>
      </Pair>
      {flow ? (
        <Pair>
          {recent}
          {due}
        </Pair>
      ) : null}
      <Pair>
        {state.holdings.length ? (
          <PortfolioPerformance
            history={portfolioHistory(state)}
            allocation={allocation(state)}
            title="Investments"
            actions={<ViewAll href="/investments" what="investments" />}
            // What it is made up of is left, on a phone, to its own page.
            className="@max-xl/overview:[&_div:has(>[data-slot=donut-chart])]:hidden"
            {...money}
          />
        ) : null}
        {watched.length ? (
          <Watchlist
            items={watched}
            description={atClose(closedOn(state))}
            onNavigate={(href) => router.push(route(href))}
            {...money}
          />
        ) : null}
      </Pair>
    </div>
  )
}
