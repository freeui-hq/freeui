import { SpendingBreakdown, type SpendingCategory } from "@/registry/freeui/blocks/spending-breakdown"

// Halcyon in November against October: holiday flights and Black Friday push travel and shopping
// up, and October's dentist bill does not come back. The card ranks them itself.
const CATEGORIES: SpendingCategory[] = [
  { id: "dining", label: "Dining out", amount: 548, previous: 506 },
  { id: "groceries", label: "Groceries", amount: 826, previous: 774 },
  { id: "health", label: "Health", amount: 148, previous: 728 },
  { id: "housing", label: "Housing", amount: 2150, previous: 2150 },
  { id: "shopping", label: "Shopping", amount: 1164, previous: 412 },
  { id: "transport", label: "Transport", amount: 312, previous: 348 },
  { id: "travel", label: "Travel", amount: 586, previous: 120 },
  { id: "utilities", label: "Utilities", amount: 286, previous: 232 },
]

export default function SpendingBreakdownDemo() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-8">
      <SpendingBreakdown categories={CATEGORIES} period="November" />
    </div>
  )
}
