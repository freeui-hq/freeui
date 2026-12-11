import { daysBetween } from "@/lib/finance/dates"
import { isEstimate } from "@/lib/finance/planning"
import type { Occurrence } from "@/lib/finance/types"
import { formatDate, formatMoney, formatSigned, until } from "@/lib/format"

/** What each kind does on its day: once it has, and before. */
const VERBS = {
  bill: { done: "Paid", coming: "Pays itself" },
  subscription: { done: "Paid", coming: "Pays itself" },
  income: { done: "Arrived", coming: "Arrives" },
  transfer: { done: "Went out", coming: "Goes out" },
}

/** "tomorrow" when it is that close, and "on Dec 20" when it is not. */
const on = (date: string, today: string) =>
  Math.abs(daysBetween(date, today)) < 2 ? until(date, today) : `on ${formatDate(date)}`

/** How something on the calendar stands: "Pays itself on Dec 12", "2 days overdue", "Arrived on Dec 1". */
export function standingOf({ recurring: { kind }, status, due, paidBy }: Occurrence, today: string) {
  switch (status) {
    case "paid":
      return `${VERBS[kind].done} ${on(paidBy?.date ?? due, today)}`
    case "scheduled":
      return `${VERBS[kind].coming} ${on(due, today)}`
    case "due":
      return `Due ${on(due, today)}`
    case "expected":
      return `Expected ${on(due, today)}`
    case "overdue": {
      const days = daysBetween(due, today)
      return days === 1 ? "A day overdue" : `${days} days overdue`
    }
  }
}

/** What has gone wrong with one that is late. */
export const missed = ({ recurring: { name, kind, autopay } }: Occurrence) =>
  !autopay ? `${name} is overdue` : kind === "transfer" ? `${name} did not go out` : `${name} could not take its payment`

/** What it comes to: "$65.00", "+$2,650.00" for pay, "about $105.00" when the bill has not come yet, and "All it owes" for a card. */
export function amountOf(item: Occurrence) {
  if (item.recurring.kind === "income") return formatSigned(item.amount)
  if (!item.amount) return "All it owes"
  return `${isEstimate(item) ? "about " : ""}${formatMoney(item.amount)}`
}

// Mixed toward the foreground, so small text keeps 4.5:1 on its own tint.
const LATE = "bg-destructive/10 text-[color-mix(in_oklab,var(--destructive)_85%,var(--foreground))]"
const PAY = "bg-positive/10 text-[color-mix(in_oklab,var(--positive)_85%,var(--foreground))]"

/** How it looks on the calendar: a chip where there is room for one, and on a phone a dot, hollow once it is paid. */
const LOOKS = {
  bill: { chip: "bg-accent text-accent-foreground", dot: "rounded-full bg-primary" },
  transfer: { chip: "bg-muted text-foreground", dot: "rounded-full bg-muted-foreground" },
  pay: { chip: PAY, dot: "rounded-full bg-positive" },
  overdue: { chip: LATE, dot: "rotate-45 rounded-[1px] bg-destructive" },
  paid: { chip: "text-muted-foreground", dot: "rounded-full border border-muted-foreground/70" },
  arrived: { chip: "text-positive", dot: "rounded-full border border-positive" },
}

export function lookOf({ recurring: { kind }, status }: Occurrence) {
  if (status === "overdue") return LOOKS.overdue
  if (status === "paid") return kind === "income" ? LOOKS.arrived : LOOKS.paid
  return kind === "income" ? LOOKS.pay : kind === "transfer" ? LOOKS.transfer : LOOKS.bill
}
