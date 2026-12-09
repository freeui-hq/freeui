import { AccountsOverview } from "@/registry/freeui/blocks/accounts-overview"
import { accounts, cards, netWorthHistory } from "@/registry/freeui/templates/finance-dashboard/data"
import { AreaChart } from "@/registry/freeui/ui/area-chart"

export const metadata = { title: "Accounts · Halcyon" }

export default function AccountsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Accounts</h1>
        <p className="mt-1 text-sm text-muted-foreground">What you have, what you owe and the cards that spend it.</p>
      </header>
      <AccountsOverview
        accounts={accounts}
        cards={cards}
        title="Accounts and cards"
        description="Changes against a month ago."
      />
      <section
        aria-labelledby="net-worth-over-time"
        className="flex min-w-0 flex-col gap-6 rounded-2xl border bg-card p-5 text-card-foreground shadow-xs"
      >
        <div>
          <h2 id="net-worth-over-time" className="text-sm font-medium">
            Net worth over time
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Every account, at the end of each week.</p>
        </div>
        <AreaChart
          label="Net worth at the end of each week, past year"
          series={[{ id: "net-worth", label: "Net worth", points: netWorthHistory }]}
          height={280}
        />
      </section>
    </div>
  )
}
