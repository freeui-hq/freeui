import { TODAY } from "@/lib/config"

import { addDays, addMonths, firstDay, lastDay, monthOf, sameDay, weekdayOf } from "./dates"
import { cents, sum } from "./money"
import { FIRST_DAY } from "./sample/ledger"
import { costOf, earnedIn, isIncome, isSpending, LAST_MONTH, merchants, spendingByDay, spentIn, THIS_MONTH } from "./spending"
import type { Flow } from "./streams"
import type { State } from "./types"

type Transactions = State["transactions"]

// ─── Periods ────────────────────────────────────────────────────────────────

/** The days a report covers, the first and the last in it: whole months, or this month so far. */
export type Period = { from: string; to: string }

export const thisMonth: Period = { from: firstDay(THIS_MONTH), to: TODAY }

/** The last so many whole months. */
export const lastMonths = (count: number): Period => ({
  from: firstDay(addMonths(THIS_MONTH, -count)),
  to: lastDay(LAST_MONTH),
})

/** Every month a period touches, oldest first. */
export function monthsIn({ from, to }: Period) {
  const months: string[] = []
  for (let month = monthOf(from); month <= monthOf(to); month = addMonths(month, 1)) months.push(month)
  return months
}

/**
 * What to hold a period against: as many months before it or, for this month so far, the same days
 * of the last. Null when the ledger does not go back that far.
 */
export function before({ from, to }: Period): Period | null {
  const months = monthsIn({ from, to }).length
  const start = firstDay(addMonths(monthOf(from), -months))
  if (start < FIRST_DAY) return null
  const whole = to === lastDay(monthOf(to))
  return { from: start, to: whole ? addDays(from, -1) : sameDay(to, -months) }
}

export const within = (transactions: Transactions, { from, to }: Period) =>
  transactions.filter((t) => t.date >= from && t.date <= to)

// ─── In, out and kept ───────────────────────────────────────────────────────

/** What came in, what went out, and what that left. */
export function totalsIn(transactions: Transactions, period: Period) {
  const inside = within(transactions, period)
  const income = sum(inside.filter(isIncome).map((t) => t.amount))
  const spending = costOf(inside.filter(isSpending))
  return { income, spending, kept: cents(income - spending) }
}

/** What was kept of what came in, as a fraction. Null when nothing came in. */
export const shareKept = ({ income, kept }: { income: number; kept: number }) => (income > 0 ? kept / income : null)

/** The id of what was kept and, when more went out than came in, of what was drawn from savings. */
export const SAVINGS = "savings"

/**
 * Where the money came from and what it became, largest first. Both sides come to the same: what
 * was kept is one of the uses, and what came out of savings is one of the sources.
 */
export function flowsIn(transactions: Transactions, period: Period): { sources: Flow[]; uses: Flow[] } {
  const byId = new Map<string, Flow>()
  for (const t of within(transactions, period)) {
    if (!isIncome(t) && !isSpending(t)) continue
    const label = isIncome(t) ? t.description : t.category
    const id = `${t.category}:${label}`
    byId.set(id, { id, label, amount: cents((byId.get(id)?.amount ?? 0) + t.amount) })
  }
  const flows = [...byId.values()].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
  const sources = flows
    .filter((flow) => flow.amount > 0)
    // A category can come out ahead, when what came back is more than what was spent.
    .map((flow) => (flow.id.startsWith("Income:") ? flow : { ...flow, label: `${flow.label} refunds` }))
  const uses = flows.filter((flow) => flow.amount < 0).map((flow) => ({ ...flow, amount: -flow.amount }))

  const { kept } = totalsIn(transactions, period)
  if (kept > 0) uses.unshift({ id: SAVINGS, label: "Kept", amount: kept })
  if (kept < 0) sources.unshift({ id: SAVINGS, label: "From savings", amount: -kept })
  return { sources, uses }
}

// ─── Month by month ─────────────────────────────────────────────────────────

/** The twelve months that end with a period, to show it among. */
export const yearTo = ({ to }: Period) => Array.from({ length: 12 }, (_, i) => addMonths(monthOf(to), i - 11))

export type MonthValue = { month: string; value: number }

/** What each category came to in a period, in the one before it, and in each of twelve months. */
export function trends({ transactions, limits }: Pick<State, "transactions" | "limits">, period: Period) {
  const earlier = before(period)
  return Object.keys(limits).map((category) => {
    const mine = transactions.filter((t) => t.category === category)
    return {
      category,
      total: costOf(within(mine, period)),
      previous: earlier && costOf(within(mine, earlier)),
      months: yearTo(period).map((month): MonthValue => ({ month, value: spentIn(mine, month) })),
    }
  })
}

/** What part of each month's income was kept, for twelve months. A month nothing came in has none. */
export const keptByMonth = (transactions: Transactions, period: Period) =>
  yearTo(period).flatMap((month): MonthValue[] => {
    const income = earnedIn(transactions, month)
    const value = shareKept({ income, kept: cents(income - spentIn(transactions, month)) })
    return value === null ? [] : [{ month, value }]
  })

// ─── Day by day ─────────────────────────────────────────────────────────────

/** The year's days in weeks that start on Sunday, with what was spent on each. Null is outside it. */
export function yearOfDays(transactions: Transactions) {
  const spent = spendingByDay(transactions)
  const yearAgo = firstDay(addMonths(THIS_MONTH, -12))
  const first = yearAgo > FIRST_DAY ? yearAgo : FIRST_DAY
  const weeks: ({ date: string; amount: number } | null)[][] = []
  for (let sunday = addDays(first, -weekdayOf(first)); sunday <= TODAY; sunday = addDays(sunday, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, i) => {
        const date = addDays(sunday, i)
        return date < first || date > TODAY ? null : { date, amount: spent.get(date) ?? 0 }
      })
    )
  }
  return weeks
}

/** What a day must come to for each darker shade: a quarter, half, three quarters and 95% of days come to less. */
export function shades(amounts: number[]) {
  const sorted = amounts.filter((amount) => amount > 0).sort((a, b) => a - b)
  return [0.25, 0.5, 0.75, 0.95].map((share) => sorted[Math.floor(share * sorted.length)] ?? 0)
}

/** The days of a period with nothing spent, and the longest run of them. */
export function quietDays(transactions: Transactions, { from, to }: Period) {
  const spent = spendingByDay(transactions)
  let count = 0
  let run = 0
  let longest = { from, days: 0 }
  for (let date = from; date <= to; date = addDays(date, 1)) {
    run = (spent.get(date) ?? 0) > 0 ? 0 : run + 1
    if (run > 0) count++
    if (run > longest.days) longest = { from: addDays(date, 1 - run), days: run }
  }
  return { count, longest }
}

// ─── Places, and the file ───────────────────────────────────────────────────

/** Where the money went by choice, the most first: shops, cafés and trips, not what comes every month. */
export const places = (transactions: Transactions, period: Period) =>
  merchants(within(transactions, period).filter((t) => !t.settles)).filter((place) => place.amount > 0)

/** A cell of a CSV file. Text that a spreadsheet would run as a formula is kept as text. */
function cell(value: string | number) {
  if (typeof value === "number") return value.toFixed(2)
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** A period's totals as a CSV file: what came in, what went out, and what was kept. */
export function reportCsv(transactions: Transactions, period: Period) {
  const { sources, uses } = flowsIn(transactions, period)
  const { income, spending, kept } = totalsIn(transactions, period)
  const listed = (kind: string, flows: Flow[]) =>
    flows.filter((flow) => flow.id !== SAVINGS).map((flow) => [kind, flow.label, flow.amount])
  return [
    ["Kind", "Name", "Amount"],
    ...listed("In", sources),
    ["In", "Total", income],
    ...listed("Out", uses),
    ["Out", "Total", spending],
    ["Kept", "Total", kept],
  ]
    .map((row) => row.map(cell).join(","))
    .join("\r\n")
}
