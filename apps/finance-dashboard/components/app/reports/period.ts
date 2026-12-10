import { lastDay, monthOf } from "@/lib/finance/dates"
import { monthsIn, type Period } from "@/lib/finance/reports"

/** What a period is held against: "the 6 months before" or "the same days of last month". */
export function periodBefore(period: Period) {
  const months = monthsIn(period).length
  if (period.to !== lastDay(monthOf(period.to))) return "the same days of last month"
  return months === 1 ? "the month before" : `the ${months} months before`
}
