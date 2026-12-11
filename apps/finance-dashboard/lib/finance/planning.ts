import { accountOf } from "./balances"
import { late, occurrences, running } from "./bills"
import {
  addDays,
  addMonths,
  dayOfMonth,
  daysBetween,
  daysInMonth,
  daysIntoWeek,
  firstDay,
  lastDay,
  monthOf,
  sameDay,
} from "./dates"
import { cents, sum } from "./money"
import { budgetsFor, hasLimit, lastMonth, limitOf, spentIn, thisMonth } from "./spending"
import type { Goal, Occurrence, State, Transaction } from "./types"

/** The first month there is anything to look back on. */
export const firstMonth = ({ since }: State) => monthOf(since)

// ─── Budgets ────────────────────────────────────────────────────────────────

/** What a month spent on what has a limit. What has none comes out of no budget. */
const spentOfLimits = (state: State, month: string) =>
  sum(budgetsFor(state, month).filter(hasLimit).map(({ spent }) => spent))

/**
 * What the budgets leave for the rest of this month, and what that is a day, today included. The
 * bills that are still to come have to be paid out of them, so as much is set aside.
 */
export function leftToSpend(state: State) {
  const limit = limitOf(state)
  const spent = spentOfLimits(state, thisMonth(state))
  const bills = billTotals(state).toPay.bills.filter((bill) => isBill(bill) && bill.recurring.category in state.limits)
  const setAside = sum(bills.map(({ amount }) => amount))
  const left = cents(limit - spent - setAside)
  const days = daysBetween(state.today, lastDay(thisMonth(state))) + 1
  return { limit, spent, setAside, left, days, perDay: cents(Math.max(0, left) / days) }
}

/** A month's budgets taken together. This month's are what the overview shows. */
export function budgetTotal(state: State, month: string): ReturnType<typeof leftToSpend> {
  if (month === thisMonth(state)) return leftToSpend(state)
  const limit = limitOf(state)
  const spent = spentOfLimits(state, month)
  return { limit, spent, setAside: 0, left: cents(limit - spent), days: 0, perDay: 0 }
}

/** How much of this month has gone, today included: 9 days of 31 on December 9. */
export const monthGone = (state: State) => dayOfMonth(state.today) / daysInMonth(thisMonth(state))

/** What a category spent in a month and the ones before it, oldest first. Fewer where the ledger begins. */
export const spendingUpTo = (state: State, category: string, month: string, count = 6) =>
  Array.from({ length: count }, (_, i) => addMonths(month, i + 1 - count))
    .filter((each) => each >= firstMonth(state))
    .map((each) => ({ month: each, spent: spentIn(state.transactions, each, category) }))

/** Some whole months up to one, oldest first. Fewer when someone has not been here as long. */
export const monthsTo = ({ since }: State, last: string, count: number) =>
  Array.from({ length: count }, (_, i) => addMonths(last, i + 1 - count)).filter((month) => firstDay(month) >= since)

/** The months that say what is usual. */
export const usualMonths = (state: State) => monthsTo(state, lastMonth(state), 6)

/** What some transactions cost in a month, averaged over some of them. */
export const averageCost = (transactions: Transaction[], months: string[]) =>
  cents(sum(months.map((month) => spentIn(transactions, month))) / Math.max(1, months.length))

/** What a category spends in a month, as a rule. */
export const usualSpending = (state: State, category: string) =>
  averageCost(state.transactions.filter((t) => t.category === category), usualMonths(state))

/** What arrives in a month as pay, before any bonus. */
export const monthlyPay = (state: State) =>
  sum(running(state).filter((item) => item.kind === "income").map((item) => item.amount))

// ─── Bills ──────────────────────────────────────────────────────────────────

/** The last month the calendar goes ahead to. */
export const lastBillMonth = (state: State) => addMonths(thisMonth(state), 3)

/** Money owed to someone else. The card's payment is not: it settles up for things that were counted when they were bought. */
const isBill = ({ recurring: item }: Occurrence) => item.kind === "bill" || item.kind === "subscription"

/** Whether it waits for you: this month's bills that do not pay themselves, and anything that is late. */
export const canPay = (state: State, { status, recurring, due, amount }: Occurrence) =>
  status === "overdue" ||
  (status === "due" && recurring.kind !== "income" && monthOf(due) <= thisMonth(state) && amount > 0)

/** Whether it is pay that may have come by now, for which there is no transaction yet. */
export const canArrive = ({ recurring, status }: Occurrence) =>
  recurring.kind === "income" && (status === "due" || status === "expected")

/** Whether its amount is a guess: a bill that differs from month to month, for a month that has not come. */
export const isEstimate = ({ recurring: item, due, status }: Occurrence) =>
  status !== "paid" && item.amounts !== undefined && !(monthOf(due) in item.amounts)

/** A month's bills and subscriptions, and what of it is late: what is left to pay, how much of that is late, and what is paid. */
export function billTotals(state: State, month = thisMonth(state)) {
  const all = occurrences(state, month).filter(isBill)
  // What is late from a month before is still to pay in this one.
  const overdue = late(state).filter(({ due }) => month === thisMonth(state) || monthOf(due) === month)
  const toPay = [...overdue, ...all.filter(({ status }) => status !== "paid" && status !== "overdue")]
  const paid = all.filter(({ status }) => status === "paid")
  const part = (bills: Occurrence[]) => ({ bills, amount: sum(bills.map((bill) => bill.amount)) })
  return { count: toPay.length + paid.length, toPay: part(toPay), overdue: part(overdue), paid: part(paid) }
}

/** A month as a calendar draws it: weeks of seven days, with null where a day belongs to another month. */
export function weeksOf(month: string) {
  const before = daysIntoWeek(firstDay(month))
  const days = daysInMonth(month)
  return Array.from({ length: Math.ceil((before + days) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = week * 7 + weekday - before
      return day >= 0 && day < days ? addDays(firstDay(month), day) : null
    })
  )
}

/** The day a key moves the calendar to. Null for other keys, and the same day where the calendar ends. */
export function dayAfterKey(state: State, date: string, key: string): string | null {
  const within = (next: string, first: string, last: string) => (next < first ? first : next > last ? last : next)
  const month = monthOf(date)
  const next = {
    ArrowLeft: addDays(date, -1),
    ArrowRight: addDays(date, 1),
    ArrowUp: addDays(date, -7),
    ArrowDown: addDays(date, 7),
    // The ends of the week, as far as they are in this month.
    Home: within(addDays(date, -daysIntoWeek(date)), firstDay(month), date),
    End: within(addDays(date, 6 - daysIntoWeek(date)), date, lastDay(month)),
    PageUp: sameDay(date, -1),
    PageDown: sameDay(date, 1),
  }[key]
  if (!next) return null
  return monthOf(next) < firstMonth(state) || monthOf(next) > lastBillMonth(state) ? date : next
}

// ─── Goals ──────────────────────────────────────────────────────────────────

/** What moves into savings every month, for the goals to share. */
export const monthlySaving = (state: State) =>
  sum(
    running(state).flatMap((item) =>
      item.kind === "transfer" && accountOf(state, item.to)?.kind === "savings" ? [item.amount] : []
    )
  )

/** How full a goal is, from 0 to 1. */
export const progressOf = ({ saved, target }: Pick<Goal, "saved" | "target">) =>
  target <= 0 ? 1 : Math.max(0, Math.min(1, saved / target))

/** What the goals that are not full yet ask for each month. */
export const monthlyAsked = (goals: Goal[]) =>
  sum(goals.filter((goal) => progressOf(goal) < 1).map((goal) => goal.monthly))

/** Whether as much goes into savings each month as the goals ask for. If not, when they fill up is for someone to see to. */
export const coversGoals = (state: State) => monthlySaving(state) >= monthlyAsked(state.goals)

/** Whole months from one to another: 1 from "2027-04" to "2027-05". */
export function monthsBetween(from: string, to: string) {
  const index = (month: string) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7))
  return index(to) - index(from)
}
