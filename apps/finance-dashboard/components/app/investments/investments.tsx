"use client"

import { useRouter } from "next/navigation"
import { Building2, Plus, Sprout, TrendingUp } from "lucide-react"

import { Afloat, Empty } from "@/components/app/empty"
import { AccountTiles } from "@/components/app/overview/account-tiles"
import { PageHeader } from "@/components/app/page-header"
import { PortfolioPerformance } from "@/components/portfolio-performance"
import { Button } from "@/components/ui/button"
import { Watchlist } from "@/components/watchlist"
import { CURRENCY, LOCALE } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { accountsOf } from "@/lib/finance/balances"
import { closedOn, watchlist } from "@/lib/finance/investments"
import { allocation, portfolioHistory } from "@/lib/finance/portfolio"
import { atClose } from "@/lib/format"
import { route } from "@/lib/paths"
import { useAppState } from "@/lib/store"

import { Holdings } from "./holdings"

const money = { currency: CURRENCY, locale: LOCALE }

/** What has been invested: what it comes to, what is owned, and what is being watched. */
export function Investments() {
  const state = useAppState()
  const router = useRouter()
  const watched = watchlist(state)
  const accounts = accountsOf(state, "brokerage")

  if (!state.holdings.length && !watched.length) {
    return (
      <div className="@container flex flex-col gap-6">
        <PageHeader title="Investments" description="What you own, and what it is worth." />
        {accounts.length ? (
          <AccountTiles kinds={["brokerage"]} />
        ) : (
          <Empty
            drawing={<Afloat icons={[Sprout, TrendingUp, Building2]} />}
            title="Nothing invested yet"
            action={
              <Button size="lg" onClick={() => openDialog({ kind: "account", account: "brokerage" })}>
                <Plus data-icon="inline-start" /> Add an account
              </Button>
            }
          >
            Add an account with your investments in it, and what it is worth counts toward what you have.
          </Empty>
        )}
      </div>
    )
  }

  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader title="Investments" description={`${atClose(closedOn(state))}.`} />
      {state.holdings.length ? (
        <PortfolioPerformance history={portfolioHistory(state)} allocation={allocation(state)} {...money} />
      ) : null}
      {/* One account with all of it needs no saying. */}
      {accounts.length > (state.holdings.length ? 1 : 0) ? <AccountTiles kinds={["brokerage"]} /> : null}
      <div className="grid items-start gap-4 @4xl:has-[>:nth-child(2)]:grid-cols-[minmax(0,1fr)_20rem] @5xl:has-[>:nth-child(2)]:grid-cols-[minmax(0,1fr)_22rem]">
        {state.holdings.length ? <Holdings /> : null}
        {watched.length ? <Watchlist items={watched} onNavigate={(href) => router.push(route(href))} {...money} /> : null}
      </div>
    </div>
  )
}
