import { SPENDING, type Spending } from "@/lib/categories"

import { addMonths, daysBetween, lastDay, monthOf, monthsFrom } from "./dates"
import { cents, sum } from "./money"
import type { Flow } from "./streams"
import type { State, Transaction } from "./types"

type Transactions = State["transactions"]

/** Moving money between your own accounts, or being paid, is not spending. */
export const isSpending = (t: Transaction) => t.category !== "Income" && t.category !== "Transfers"
export const isIncome = (t: Transaction) => t.category === "Income"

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
  const months = new Map<string, { name: string; source: string; amount: number }>()
  for (const t of transactions) {
    if (t.category === "Transfers") continue
    const name = isIncome(t) ? t.description : t.category
    const source = isIncome(t) ? name : `${name} refunds`
    const key = `${monthOf(t.date)} ${source}`
    months.set(key, { name, source, amount: cents((months.get(key)?.amount ?? 0) + t.amount) })
  }
  const sources = new Map<string, number>()
  const uses = new Map<string, number>()
  for (const { name, source, amount } of months.values()) {
    if (amount > 0) sources.set(source, cents((sources.get(source) ?? 0) + amount))
    if (amount < 0) uses.set(name, cents((uses.get(name) ?? 0) - amount))
  }
  const largestFirst = (way: "in" | "out", flows: Map<string, number>) =>
    [...flows]
      .map(([label, amount]): Flow => ({ id: `${way}:${label}`, label, amount }))
      .sort((a, b) => b.amount - a.amount)
  return {
    income: sum([...sources.values()]),
    spending: sum([...uses.values()]),
    sources: largestFirst("in", sources),
    uses: largestFirst("out", uses),
  }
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

/** What each category cost. */
export const costs = (transactions: Transactions) =>
  new Map(inAndOut(transactions).uses.map(({ label, amount }) => [label, amount]))

/** The categories in the order the pages list them, and after them anything else that cost something. */
export const listed = (...all: Map<string, number>[]) =>
  [...new Set([...SPENDING, ...all.flatMap((each) => [...each.keys()])])] as Spending[]

/** What a month's money went on, with the month before for the change. */
export function spendingByCategory({ transactions, today }: State, month = lastMonth({ today })) {
  const now = costs(inMonth(transactions, month))
  const before = costs(inMonth(transactions, addMonths(month, -1)))
  return listed(now, before)
    .map((category) => ({
      id: category.toLowerCase(),
      label: category,
      amount: now.get(category) ?? 0,
      previous: before.get(category) ?? 0,
    }))
    .filter(({ amount, previous }) => amount > 0 || previous > 0)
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
export const limitOf = ({ limits }: State) => sum(Object.values(limits).map((limit) => limit ?? 0))

/** Who the money went to, the largest first. */
export function merchants(transactions: Transactions) {
  const byName = new Map<string, { name: string; category: string; amount: number; count: number }>()
  for (const t of transactions) {
    if (!isSpending(t)) continue
    const name = t.merchant ?? t.description
    const entry = byName.get(name) ?? { name, category: t.category, amount: 0, count: 0 }
    byName.set(name, { ...entry, amount: cents(entry.amount - t.amount), count: entry.count + 1 })
  }
  return [...byName.values()].sort((a, b) => b.amount - a.amount)
}

/** What was spent on each day there are transactions from, by date. */
export function spendingByDay(transactions: Transactions) {
  const days = new Map<string, Transaction[]>()
  for (const t of transactions) days.set(t.date, [...(days.get(t.date) ?? []), t])
  return new Map([...days].map(([date, all]) => [date, costOf(all)]))
}

/** What the budgets leave for the rest of this month, and what that is a day, today included. */
export function leftToSpend(state: State) {
  const limit = limitOf(state)
  const spent = spentIn(state.transactions, thisMonth(state))
  const left = cents(limit - spent)
  const days = daysBetween(state.today, lastDay(thisMonth(state))) + 1
  return { limit, spent, left, days, perDay: cents(Math.max(0, left) / days) }
}
