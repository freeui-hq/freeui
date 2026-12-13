import { CashFlowChart, type CashFlowMonth } from "@/registry/freeui/blocks/cash-flow-chart"

// A year of Halcyon: a salary near $7,000, the annual bonus in March, a summer trip in July and
// holiday spending in December and again from late November.
const MONTHS: CashFlowMonth[] = [
  { month: "2025-12", income: 7180, spending: 8240 },
  { month: "2026-01", income: 7000, spending: 4720 },
  { month: "2026-02", income: 7000, spending: 4390 },
  { month: "2026-03", income: 11850, spending: 5160 },
  { month: "2026-04", income: 7000, spending: 5030 },
  { month: "2026-05", income: 7120, spending: 5340 },
  { month: "2026-06", income: 7000, spending: 5880 },
  { month: "2026-07", income: 7000, spending: 6210 },
  { month: "2026-08", income: 7240, spending: 4960 },
  { month: "2026-09", income: 7000, spending: 4810 },
  { month: "2026-10", income: 7000, spending: 5270 },
  { month: "2026-11", income: 7310, spending: 6020 },
  // December so far: the first paycheck, rent and a week of everything else.
  { month: "2026-12", income: 3500, spending: 2870, partial: true },
]

export default function CashFlowChartDemo() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-8">
      <CashFlowChart months={MONTHS} description="All Halcyon accounts" />
    </div>
  )
}
