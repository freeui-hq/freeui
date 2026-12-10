import { dayOfMonth, lastDay, monthOf } from "@/lib/finance/dates"
import { monthsIn, type Period } from "@/lib/finance/reports"
import { formatDate } from "@/lib/format"

/** Whether a period's last month is over, as it is for all but this month so far. */
const isWhole = ({ to }: Period) => to === lastDay(monthOf(to))

/** "June to November 2026", "November 2026" or, for a month that is not over, "December 1 to 9, 2026". */
export function periodName(period: Period) {
  const { from, to } = period
  const first = monthOf(from)
  const last = monthOf(to)
  const year = last.slice(0, 4)
  if (first !== last) {
    return `${formatDate(first, first.startsWith(year) ? "month" : "monthYear")} to ${formatDate(last, "monthYear")}`
  }
  if (isWhole(period)) return formatDate(last, "monthYear")
  return `${formatDate(last, "month")} ${dayOfMonth(from)} to ${dayOfMonth(to)}, ${year}`
}

/** What a period is held against: "the 6 months before" or "the same days of last month". */
export function periodBefore(period: Period) {
  const months = monthsIn(period).length
  if (!isWhole(period)) return "the same days of last month"
  return months === 1 ? "the month before" : `the ${months} months before`
}
