import { BarChart, type BarGroup, type BarKey } from "@/registry/freeui/ui/bar-chart"

const keys: BarKey[] = [
  { id: "income", label: "Income" },
  { id: "spending", label: "Spending" },
]

const months: BarGroup[] = [
  { label: "Jun", values: { income: 6420, spending: 4870 } },
  { label: "Jul", values: { income: 6380, spending: 5320 } },
  { label: "Aug", values: { income: 7150, spending: 4610 } },
  { label: "Sep", values: { income: 6420, spending: 5980 } },
  { label: "Oct", values: { income: 6610, spending: 4450 } },
  { label: "Nov", values: { income: 8240, spending: 5130 } },
  // December has only begun: one paycheck in, rent and a few days out.
  { label: "Dec", values: { income: 3210, spending: 2480 }, partial: true },
]

export default function BarChartDemo() {
  return (
    <div className="w-full max-w-2xl rounded-2xl border bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 p-5 text-card-foreground sm:p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <p className="text-sm text-muted-foreground">Saved since June</p>
          <p className="text-2xl font-medium tracking-tight tabular-nums">+$11,590</p>
        </div>
        <p className="text-sm text-muted-foreground">All Halcyon accounts</p>
      </div>
      <BarChart label="Income and spending, June to December 2026, December so far" data={months} keys={keys} />
    </div>
  )
}
