import { SPENDING, type Spending } from "@/lib/categories"

import { addMonths, firstDay, lastDay, monthOf, monthsFrom } from "./dates"
import { cents, sum } from "./money"
import type { Flow } from "./streams"
import type { State, Transaction } from "./types"

type Transactions = State["transactions"]

/** Moving money between your own accounts, or being paid, is not spending. */
export const isSpending = (t: Transaction) => t.category !== "Income" && t.category !== "Transfers"
export const isIncome = (t: Transaction) => t.category === "Income"

/** Who was paid or, of what came in, what it was: "Juniper Market", "Salary". */
export const nameOf = (t: Transaction) => (isIncome(t) ? t.description : (t.merchant ?? t.description))

export const thisMonth = ({ today }: Pick<State, "today">) => monthOf(today)
/** The last whole month, which the overview looks back on. */
export const lastMonth = ({ today }: Pick<State, "today">) => addMonths(monthOf(today), -1)

export const inMonth = (transactions: Transactions, month: string) => transactions.filter((t) => t.date.startsWith(month))

/**
 * What came in and what went out in some transactions: where it came from, and what it went on.
 * Every figure of money in or out is worked out here, so that the pages agree and the parts of each
 * add up to it.
 *
 * In a month, money back takes away from what its category cost. When more came back than it cost,
 * the category has cost nothing and the rest came in. A longer time is the sum of its months.
 */
export function inAndOut(transactions: Transactions) {
  const months = new Map<string, { of: NonNullable<Flow["of"]>; amount: number }>()
  for (const t of transactions) {
    if (t.category === "Transfers") continue
    const of = { category: t.category, ...(isIncome(t) ? { name: nameOf(t) } : {}) }
    const key = [monthOf(t.date), of.category, of.name].join()
    months.set(key, { of, amount: cents((months.get(key)?.amount ?? 0) + t.amount) })
  }
  const flows = new Map<string, Flow>()
  for (const { of, amount } of months.values()) {
    if (amount === 0) continue
    const label = of.name ?? (amount > 0 ? `${of.category} refunds` : of.category)
    const id = `${amount > 0 ? "in" : "out"}:${label}`
    flows.set(id, { id, label, of, amount: cents((flows.get(id)?.amount ?? 0) + Math.abs(amount)) })
  }
  const largestFirst = (way: "in" | "out") =>
    [...flows.values()].filter(({ id }) => id.startsWith(way)).sort((a, b) => b.amount - a.amount)
  const [sources, uses] = [largestFirst("in"), largestFirst("out")]
  const total = (all: Flow[]) => sum(all.map(({ amount }) => amount))
  return { income: total(sources), spending: total(uses), sources, uses }
}

/** What transactions cost. */
export const costOf = (transactions: Transactions) => inAndOut(transactions).spending

export const spentIn = (transactions: Transactions, month: string, category?: string) =>
  costOf(inMonth(transactions, month).filter((t) => !category || t.category === category))

export const earnedIn = (transactions: Transactions, month: string) => inAndOut(inMonth(transactions, month)).income

/** Money in and out by month, for every whole month since the first day, oldest first. */
export const cashFlow = (state: State) =>
  monthsFrom(state.since, lastDay(lastMonth(state))).map((month) => {
    const { income, spending } = inAndOut(inMonth(state.transactions, month))
    return { month, income, spending }
  })

/** cashFlow, then this month so far, once anything has come in or gone out in it. */
export function cashFlowSoFar(state: State) {
  const month = thisMonth(state)
  const { income, spending } = inAndOut(inMonth(state.transactions, month))
  return [...cashFlow(state), ...(income || spending ? [{ month, income, spending, partial: true }] : [])]
}

/** What each category cost. */
export const costs = (transactions: Transactions) =>
  new Map(inAndOut(transactions).uses.map(({ label, amount }) => [label, amount]))

/** The categories in the order the pages list them, and after them anything else that cost something. */
export const listed = (...all: Map<string, number>[]) =>
  [...new Set([...SPENDING, ...all.flatMap((each) => [...each.keys()])])] as Spending[]

/** The month to look back on: the last whole one or, until anything was spent in one, this. */
export const monthBehind = (state: State) =>
  spentIn(state.transactions, lastMonth(state)) > 0 ? lastMonth(state) : thisMonth(state)

/** What a month's money went on, with the month before for the change when there was all of one. */
export function spendingByCategory({ transactions, today, since }: State, month = lastMonth({ today })) {
  const monthBefore = addMonths(month, -1)
  const now = costs(inMonth(transactions, month))
  const before = costs(firstDay(monthBefore) < since ? [] : inMonth(transactions, monthBefore))
  return listed(now, before)
    .map((category) => ({
      id: category.toLowerCase(),
      label: category,
      amount: now.get(category) ?? 0,
      ...(before.size ? { previous: before.get(category) ?? 0 } : {}),
    }))
    .filter(({ amount, previous = 0 }) => amount > 0 || previous > 0)
}

/** What a category has spent in a month, and may. Its limit is undefined until it has one. */
export type Budget = { category: Spending; spent: number; limit: number | undefined }

/** Every category's budget, for a month. */
export function budgetsFor({ transactions, limits, today }: State, month = lastMonth({ today })): Budget[] {
  const spent = costs(inMonth(transactions, month))
  return listed(spent).map((category) => ({ category, spent: spent.get(category) ?? 0, limit: limits[category] }))
}

export const hasLimit = (budget: Budget): budget is Budget & { limit: number } => budget.limit !== undefined

export const isOver = (budget: Budget): budget is Budget & { limit: number } =>
  hasLimit(budget) && budget.spent > budget.limit

/** What every category may spend in a month, together. */
export const limitOf = ({ limits }: State) => sum(SPENDING.map((category) => limits[category] ?? 0))

/** Who the money went to, the largest first. */
export function merchants(transactions: Transactions) {
  const byName = new Map<string, Transaction[]>()
  for (const t of transactions) if (isSpending(t)) byName.set(nameOf(t), [...(byName.get(nameOf(t)) ?? []), t])
  return [...byName]
    .map(([name, all]) => ({ name, category: all[0]!.category, amount: costOf(all), count: all.length }))
    .sort((a, b) => b.amount - a.amount)
}

/** What was spent on each day there are transactions from, by date. */
export function spendingByDay(transactions: Transactions) {
  const days = new Map<string, Transaction[]>()
  for (const t of transactions) days.set(t.date, [...(days.get(t.date) ?? []), t])
  return new Map([...days].map(([date, all]) => [date, costOf(all)]))
}
