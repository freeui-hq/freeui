import { TODAY } from "@/lib/config"

import { addMonths, daysBetween, lastDay, monthOf } from "./dates"
import { cents, sum } from "./money"
import type { State, Transaction } from "./types"

type Transactions = State["transactions"]

/** Moving money between your own accounts, or being paid, is not spending. */
export const isSpending = (t: Transaction) => t.category !== "Income" && t.category !== "Transfers"
export const isIncome = (t: Transaction) => t.category === "Income"

export const THIS_MONTH = monthOf(TODAY)
/** The last whole month, which the overview looks back on. */
export const LAST_MONTH = addMonths(THIS_MONTH, -1)

export const inMonth = (transactions: Transactions, month: string) => transactions.filter((t) => t.date.startsWith(month))

/** What transactions cost: purchases less refunds. Subtracting from 0 keeps an empty month from reading -$0.00. */
export const costOf = (transactions: Transactions) => cents(0 - sum(transactions.map((t) => t.amount)))

export const spentIn = (transactions: Transactions, month: string, category?: string) =>
  costOf(inMonth(transactions, month).filter((t) => isSpending(t) && (!category || t.category === category)))

export const earnedIn = (transactions: Transactions, month: string) =>
  sum(inMonth(transactions, month).filter(isIncome).map((t) => t.amount))

/** Every month with a transaction in it, oldest first. */
export const monthsOf = (transactions: Transactions) => [...new Set(transactions.map((t) => monthOf(t.date)))].sort()

/** Money in and out by month, for every whole month, oldest first. */
export const cashFlow = (transactions: Transactions) =>
  monthsOf(transactions)
    .filter((month) => month < THIS_MONTH)
    .map((month) => ({ month, income: earnedIn(transactions, month), spending: spentIn(transactions, month) }))

/** What a month's money went on, in the order the budgets list it, with the month before for the change. */
export const spendingByCategory = (state: Pick<State, "transactions" | "limits">, month = LAST_MONTH) =>
  Object.keys(state.limits)
    .map((category) => ({
      id: category.toLowerCase(),
      label: category,
      amount: spentIn(state.transactions, month, category),
      previous: spentIn(state.transactions, addMonths(month, -1), category),
    }))
    .filter((category) => category.amount > 0 || category.previous > 0)

export const budgetsFor = (state: Pick<State, "transactions" | "limits">, month = LAST_MONTH) =>
  Object.entries(state.limits).map(([category, limit]) => ({
    category,
    limit,
    spent: spentIn(state.transactions, month, category),
  }))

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

/** What was spent on each day that had any spending, by date. */
export function spendingByDay(transactions: Transactions) {
  const days = new Map<string, number>()
  for (const t of transactions) if (isSpending(t)) days.set(t.date, cents((days.get(t.date) ?? 0) - t.amount))
  return days
}

/** What the budgets leave for the rest of this month, and what that is a day, today included. */
export function leftToSpend(state: Pick<State, "transactions" | "limits">) {
  const limit = sum(Object.values(state.limits))
  const spent = spentIn(state.transactions, THIS_MONTH)
  const left = cents(limit - spent)
  const days = daysBetween(TODAY, lastDay(THIS_MONTH)) + 1
  return { limit, spent, left, days, perDay: cents(Math.max(0, left) / days) }
}
