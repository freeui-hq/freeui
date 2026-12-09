import { BudgetProgress } from "@/registry/freeui/blocks/budget-progress"
import { CashFlowChart } from "@/registry/freeui/blocks/cash-flow-chart"
import { SpendingBreakdown } from "@/registry/freeui/blocks/spending-breakdown"
import { budgets, cashFlow, period, spending } from "@/registry/freeui/templates/finance-dashboard/data"

export const metadata = { title: "Budgets · Halcyon" }

export default function BudgetsPage() {
  return (
    <div className="@container flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Budgets</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {period.label} against the limits you set, with the months around it.
        </p>
      </header>
      <BudgetProgress budgets={budgets} period={period.label} />
      <div className="grid gap-4 @4xl:grid-cols-2">
        <SpendingBreakdown categories={spending} period={period.label} />
        <CashFlowChart months={cashFlow} defaultRange={12} description="Every account, by month" />
      </div>
    </div>
  )
}
