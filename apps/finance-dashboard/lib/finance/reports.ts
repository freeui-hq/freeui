import { addDays, addMonths, daysIntoWeek, firstDay, lastDay, monthOf, monthsFrom, sameDay } from "./dates"
import { cents } from "./money"
import {
  costs,
  inAndOut,
  inMonth,
  isSpending,
  lastMonth,
  listed,
  merchants,
  nameOf,
  spendingByDay,
  thisMonth,
} from "./spending"
import type { Flow } from "./streams"
import type { State } from "./types"

type Transactions = State["transactions"]

// ─── Periods ────────────────────────────────────────────────────────────────

/** The days a report covers, the first and the last in it: whole months, or this month so far. */
export type Period = { from: string; to: string }

export const monthSoFar = (state: State): Period => ({ from: firstDay(thisMonth(state)), to: state.today })

/** The last so many whole months or, for someone who has not been here as long, as many as there have been. */
export function lastMonths(state: State, count: number): Period {
  const [from, first, last] = [addMonths(thisMonth(state), -count), monthOf(state.since), lastMonth(state)]
  return { from: firstDay(from < first && first <= last ? first : from), to: lastDay(last) }
}

/** Every month a period touches, oldest first. */
export const monthsIn = ({ from, to }: Period) => monthsFrom(from, to)

/**
 * What to hold a period against: as many months before it or, for this month so far, the same days
 * of the last. Null when the ledger does not go back that far.
 */
export function before({ since }: State, { from, to }: Period): Period | null {
  const months = monthsIn({ from, to }).length
  const start = firstDay(addMonths(monthOf(from), -months))
  if (start < since) return null
  const whole = to === lastDay(monthOf(to))
  return { from: start, to: whole ? addDays(from, -1) : sameDay(to, -months) }
}

export const within = (transactions: Transactions, { from, to }: Period) =>
  transactions.filter((t) => t.date >= from && t.date <= to)

// ─── In, out and kept ───────────────────────────────────────────────────────

/** What came in, what went out, and what that left. */
export function totalsIn(transactions: Transactions, period: Period) {
  const { income, spending } = inAndOut(within(transactions, period))
  return { income, spending, kept: cents(income - spending) }
}

/** What was kept of what came in, as a fraction. Null when nothing came in. */
export const shareKept = ({ income, kept }: { income: number; kept: number }) => (income > 0 ? kept / income : null)

/** The id of what was kept and, when more went out than came in, of what that took from what there was. */
export const KEPT = "kept"

/**
 * Where the money came from and what it became, largest first. Both sides come to the same: what
 * was kept is one of the uses, and what there was already is one of the sources.
 */
export function flowsIn(transactions: Transactions, period: Period): { sources: Flow[]; uses: Flow[] } {
  const { sources, uses, income, spending } = inAndOut(within(transactions, period))
  const kept = cents(income - spending)
  if (kept > 0) uses.unshift({ id: KEPT, label: "Kept", amount: kept })
  if (kept < 0) sources.unshift({ id: KEPT, label: "From what you had", amount: -kept })
  return { sources, uses }
}

// ─── Month by month ─────────────────────────────────────────────────────────

/** The twelve months that end with a period, to show it among. */
export const yearTo = ({ to }: Period) => Array.from({ length: 12 }, (_, i) => addMonths(monthOf(to), i - 11))

/** A month's figure. Null when there is nothing to work it out from. */
export type MonthValue = { month: string; value: number | null }

/** The month that came to the most, the last one when there are two. */
export const highest = (months: MonthValue[]) =>
  months.reduce((most, month) => ((month.value ?? -Infinity) >= (most.value ?? -Infinity) ? month : most))

/** What each category came to in a period, in the one before it, and in each of twelve months. */
export function trends(state: State, period: Period) {
  const { transactions } = state
  const earlier = before(state, period)
  const now = costs(within(transactions, period))
  const then = earlier && costs(within(transactions, earlier))
  const months = yearTo(period).map((month) => ({ month, spent: costs(inMonth(transactions, month)) }))
  return listed(now, ...months.map(({ spent }) => spent)).map((category) => ({
    category,
    total: now.get(category) ?? 0,
    previous: then && (then.get(category) ?? 0),
    months: months.map(({ month, spent }) => ({ month, value: spent.get(category) ?? 0 })),
  }))
}

/** What part of each month's income was kept, for twelve months. */
export const keptByMonth = (transactions: Transactions, period: Period) =>
  yearTo(period).map(
    (month): MonthValue => ({
      month,
      value: shareKept(totalsIn(transactions, { from: firstDay(month), to: lastDay(month) })),
    })
  )

// ─── Day by day ─────────────────────────────────────────────────────────────

/** The year's days in weeks, with what was spent on each. Null is outside it. */
export function yearOfDays(state: State) {
  const { since, today } = state
  const spent = spendingByDay(state.transactions)
  const yearAgo = firstDay(addMonths(thisMonth(state), -12))
  const first = yearAgo > since ? yearAgo : since
  const weeks: ({ date: string; amount: number } | null)[][] = []
  for (let start = addDays(first, -daysIntoWeek(first)); start <= today; start = addDays(start, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, i) => {
        const date = addDays(start, i)
        return date < first || date > today ? null : { date, amount: spent.get(date) ?? 0 }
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

/** Where the money went by choice, the most first: shops, cafés and trips, not those who only send bills. */
export function places(transactions: Transactions, period: Period) {
  const some = within(transactions, period)
  const chosen = new Set(some.filter((t) => isSpending(t) && !t.settles).map(nameOf))
  return merchants(some).filter(({ name, amount }) => chosen.has(name) && amount > 0)
}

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
    flows.filter((flow) => flow.id !== KEPT).map((flow) => [kind, flow.label, flow.amount])
  return [
    ["Kind", "Name", "Amount"],
    ...listed("Came in", sources),
    ["Came in", "Total", income],
    ...listed("Went out", uses),
    ["Went out", "Total", spending],
    ["Kept", "Total", kept],
  ]
    .map((row) => row.map(cell).join(","))
    .join("\r\n")
}
