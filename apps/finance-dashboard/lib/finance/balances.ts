import { TODAY } from "@/lib/config"

import { addDays, dateOf, dayNumber, sameDay, weekdayOf } from "./dates"
import { investedOn } from "./investments"
import { cents, changeBetween } from "./money"
import { accounts, FIRST_DAY, opening } from "./sample/ledger"
import type { Account, State } from "./types"

type Transactions = State["transactions"]
export type Point = { date: string; value: number }

const BROKERAGE = accounts.find((account) => account.kind === "brokerage")!.id

export { accounts }

export const accountOf = (id: string) => accounts.find((account) => account.id === id)
export const accountName = (id: string) => accountOf(id)?.name ?? id

/** What an account held at the end of a day. A credit card's balance is what it owes, below zero. */
export function balanceOn(transactions: Transactions, account: string, date = TODAY) {
  if (account === BROKERAGE) return investedOn(date)
  let balance = opening[account] ?? 0
  for (const t of transactions) if (t.account === account && t.date <= date) balance += t.amount
  return cents(balance)
}

export const cashOn = (transactions: Transactions, date = TODAY) =>
  cents(balanceOn(transactions, "checking", date) + balanceOn(transactions, "savings", date))

/** What the card owes, above zero. */
export const owedOn = (transactions: Transactions, date = TODAY) => cents(0 - balanceOn(transactions, "card", date))

export const netWorthOn = (transactions: Transactions, date = TODAY) =>
  cents(cashOn(transactions, date) + investedOn(date) - owedOn(transactions, date))

/** Every day from the first in the ledger to today. */
const DAYS = Array.from({ length: dayNumber(TODAY) - dayNumber(FIRST_DAY) + 1 }, (_, i) => dateOf(dayNumber(FIRST_DAY) + i))

/** The end of every week, on Fridays, and today: enough points for a year on a chart. */
export const WEEKS = DAYS.filter((date) => weekdayOf(date) === 5 || date === TODAY)

/** What the accounts held together at the end of every day, one point a day. */
export function balanceHistory(transactions: Transactions, ids: string[]): Point[] {
  const moved = new Map<string, number>()
  for (const t of transactions) {
    if (ids.includes(t.account)) moved.set(t.date, (moved.get(t.date) ?? 0) + t.amount)
  }
  let balance = ids.reduce((total, id) => total + (opening[id] ?? 0), 0)
  return DAYS.map((date) => {
    balance += moved.get(date) ?? 0
    return { date, value: cents(balance + (ids.includes(BROKERAGE) ? investedOn(date) : 0)) }
  })
}

/** Net worth at the end of every day. */
export const netWorthHistory = (transactions: Transactions) => balanceHistory(transactions, accounts.map((account) => account.id))

/** Thins daily points to the first and the ends of weeks, so a year draws as a calm line and still starts on its own day. */
export const weekly = (points: Point[]) => points.filter((point, i) => i === 0 || WEEKS.includes(point.date))

/** The points from some days back to the last. */
export function lastDays(points: Point[], days: number) {
  const last = points.at(-1)?.date
  return last ? points.filter((point) => point.date >= addDays(last, -days)) : points
}

export type AccountSummary = Account & {
  balance: number
  /** Against the same day a month ago, as a fraction. For a credit card, the change in what it owes. */
  change: number
  /** The last ninety days. */
  history: Point[]
}

export function accountSummary(transactions: Transactions, account: Account): AccountSummary {
  const sign = account.kind === "credit" ? -1 : 1
  const balance = balanceOn(transactions, account.id)
  const then = balanceOn(transactions, account.id, sameDay(TODAY, -1))
  return {
    ...account,
    balance,
    change: changeBetween(sign * then, sign * balance),
    history: lastDays(balanceHistory(transactions, [account.id]), 90),
  }
}

export const accountSummaries = (transactions: Transactions) =>
  accounts.map((account) => accountSummary(transactions, account))
