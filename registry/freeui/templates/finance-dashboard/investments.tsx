import { HoldingsTable } from "@/registry/freeui/blocks/holdings-table"
import { PortfolioPerformance } from "@/registry/freeui/blocks/portfolio-performance"
import { Watchlist } from "@/registry/freeui/blocks/watchlist"
import { allocation, holdings, portfolioHistory, watchlist } from "@/registry/freeui/templates/finance-dashboard/data"

export const metadata = { title: "Investments · Halcyon" }

export default function InvestmentsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Investments</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your brokerage account, at today&apos;s close.</p>
      </header>
      <PortfolioPerformance history={portfolioHistory} allocation={allocation} />
      <HoldingsTable holdings={holdings} description="Total gain counts from what each holding cost." />
      <Watchlist items={watchlist} description="Stocks you own or follow, with the day's change." />
    </div>
  )
}
