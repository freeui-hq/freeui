import { BudgetProgress, type Budget } from "@/registry/freeui/blocks/budget-progress"

// Halcyon's November, the same spending as Spending Breakdown shows: Black Friday takes shopping
// past its limit, rent uses all of its own, and the month still ends under the total.
const BUDGETS: Budget[] = [
  { category: "Housing", limit: 2150, spent: 2150 },
  { category: "Groceries", limit: 900, spent: 826 },
  { category: "Dining out", limit: 600, spent: 548 },
  { category: "Shopping", limit: 800, spent: 1164 },
  { category: "Transport", limit: 400, spent: 312 },
  { category: "Travel", limit: 700, spent: 586 },
  { category: "Utilities", limit: 300, spent: 286 },
  { category: "Health", limit: 300, spent: 148 },
]

export default function BudgetProgressDemo() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8">
      <BudgetProgress budgets={BUDGETS} period="November" />
    </div>
  )
}
