import { AreaChart, type ChartSeries } from "@/registry/freeui/ui/area-chart"

// A Halcyon investing account through 2026: a deposit of $1,000 every month, and what it grew to.
const months = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"].map(
  (m) => `2026-${m}-01`
)
const values = [41250, 42980, 41620, 43870, 46210, 47040, 49380, 48650, 51290, 52870, 55140, 57480]

const portfolio: ChartSeries[] = [
  {
    id: "value",
    label: "Portfolio value",
    points: months.map((date, i) => ({ date, value: values[i]! })),
  },
  {
    id: "contributions",
    label: "Total contributions",
    points: months.map((date, i) => ({ date, value: 38000 + i * 1000 })),
  },
]

// The checking account over the last 30 days: paydays on Nov 13 and 27, a card payment, rent on the 1st.
const balances = [
  3420, 3362, 3297, 6418, 6341, 6283, 4995, 4930, 4871, 4712, 4655, 4561, 4498, 4436, 4380, 4302,
  4141, 7244, 7172, 7101, 7036, 5142, 4288, 4231, 4160, 4072, 4015, 3951, 3874, 3812,
]
const day = (offset: number) => new Date(Date.UTC(2026, 10, 10 + offset)).toISOString().slice(0, 10)

const checking: ChartSeries[] = [
  {
    id: "checking",
    label: "Checking",
    points: balances.map((value, i) => ({ date: day(i), value })),
  },
]

export default function AreaChartDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-6">
      <section className="bg-card text-card-foreground rounded-2xl border p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <div>
            <p className="text-muted-foreground text-sm">Portfolio value</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">$57,480</p>
          </div>
          <p className="text-muted-foreground text-sm">
            <span className="text-foreground font-medium">+$8,480 (17.3%)</span> more than you put
            in
          </p>
        </div>
        <AreaChart
          label="Portfolio value against total contributions, January to December 2026"
          series={portfolio}
        />
      </section>

      <section className="bg-card text-card-foreground rounded-2xl border p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <div>
            <p className="text-muted-foreground text-sm">Checking balance</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">$3,812</p>
          </div>
          <p className="text-muted-foreground text-sm">Last 30 days</p>
        </div>
        <AreaChart
          variant="line"
          label="Checking balance, last 30 days"
          series={checking}
          height={180}
        />
      </section>
    </div>
  )
}
