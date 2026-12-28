import { DonutChart, type Slice } from "@/registry/freeui/ui/donut-chart"

const spending: Slice[] = [
  { id: "housing", label: "Housing", value: 1850 },
  { id: "groceries", label: "Groceries", value: 612 },
  { id: "transport", label: "Transport", value: 284 },
  { id: "dining", label: "Dining out", value: 236 },
  { id: "shopping", label: "Shopping", value: 172 },
  { id: "health", label: "Health", value: 148 },
  { id: "subscriptions", label: "Subscriptions", value: 74 },
]

export default function DonutChartDemo() {
  return (
    <div className="w-full max-w-xl rounded-2xl border bg-card shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30 p-5 text-card-foreground sm:p-6">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <p className="text-sm font-medium">Spending by category</p>
        <p className="text-sm text-muted-foreground">November</p>
      </div>
      <DonutChart label="Spending by category, November 2026" data={spending} />
    </div>
  )
}
