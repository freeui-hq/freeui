"use client"

import { useRouter } from "next/navigation"

import { PageHeader } from "@/components/app/page-header"
import { PortfolioPerformance } from "@/components/portfolio-performance"
import { Watchlist } from "@/components/watchlist"
import { CURRENCY, LOCALE } from "@/lib/config"
import { allocation, portfolioHistory, watchlist } from "@/lib/finance/investments"
import { useAppState } from "@/lib/store"

import { Holdings } from "./holdings"

const money = { currency: CURRENCY, locale: LOCALE }

/** What has been invested: what it comes to, what is owned, and what is being watched. */
export function Investments() {
  const state = useAppState()
  const router = useRouter()
  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader title="Investments" description="At today's close." />
      <PortfolioPerformance history={portfolioHistory(state)} allocation={allocation(state)} {...money} />
      <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem] @5xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Holdings />
        <Watchlist items={watchlist(state)} onNavigate={(href) => router.push(href)} {...money} />
      </div>
    </div>
  )
}
