import { TODAY } from "@/lib/config"

import { balanceHistory, cashOn, lastDays, netWorthOn, owedOn, weekly, type Point } from "./balances"
import { occurrences } from "./bills"
import { addMonths, dayIn, daysBetween, lastDay, monthOf, sameDay } from "./dates"
import { investedOn, positions } from "./investments"
import { cents, changeBetween, sum } from "./money"
import { costOf, inMonth, isSpending, LAST_MONTH, THIS_MONTH } from "./spending"
import type { Account, Card, State, Transaction } from "./types"

type Transactions = State["transactions"]

/** When each account was opened, which is before the ledger begins. */
export const opened: Record<string, string> = {
  checking: "2019-03-14",
  savings: "2020-01-06",
  card: "2021-09-20",
  brokerage: "2022-05-02",
}

/** Net worth, and the parts that make it up. Every share is of what you have, so that what you owe can be weighed against it. */
export function standing(transactions: Transactions) {
  const cash = cashOn(transactions)
  const investments = investedOn()
  const owed = owedOn(transactions)
  const have = cents(cash + investments)
  const part = (amount: number) => ({ amount, share: have > 0 ? amount / have : 0 })
  return {
    netWorth: netWorthOn(transactions),
    before: netWorthOn(transactions, sameDay(TODAY, -1)),
    cash: part(cash),
    investments: part(investments),
    owed: part(owed),
  }
}

/** What an account held at the end of every day. For a credit card it is what it owed, above zero. */
export const historyOf = (transactions: Transactions, account: Account): Point[] =>
  balanceHistory(transactions, [account.id]).map(({ date, value }) => ({
    date,
    value: account.kind === "credit" ? cents(0 - value) : value,
  }))

/** The last months of a history. A year of days would be a thicket, so the longer spans keep the ends of weeks. */
export function lastMonths(points: Point[], months: number) {
  const span = lastDays(points, daysBetween(sameDay(TODAY, -months), TODAY))
  return months > 3 ? weekly(span) : span
}

/**
 * Money into and out of an account in a month, transfers included. Both are above zero. On a credit
 * card a refund is that much less spent, as it is everywhere else, and not money in.
 */
export function moved(transactions: Transactions, { id, kind }: Account, month = THIS_MONTH) {
  const own = inMonth(transactions, month).filter((t) => t.account === id)
  const isIn = (t: Transaction) => t.amount > 0 && !(kind === "credit" && isSpending(t))
  return {
    in: sum(own.filter(isIn).map((t) => t.amount)),
    out: costOf(own.filter((t) => !isIn(t))),
  }
}

/** What the savings account has earned since the year began. */
export const interestThisYear = (transactions: Transactions) =>
  sum(
    transactions
      .filter((t) => t.account === "savings" && t.description === "Savings interest" && t.date.slice(0, 4) === TODAY.slice(0, 4))
      .map((t) => t.amount)
  )

/** How much of a credit card's limit is used. A card that has been overpaid uses none of it. */
export function creditUsed(transactions: Transactions, { limit = 0 }: Account) {
  const owed = owedOn(transactions)
  return { owed, limit, left: cents(limit - owed), used: limit > 0 ? Math.max(0, owed / limit) : 0 }
}

/** This month's payment of the card, and the day of the one after it. */
export function cardPayment(transactions: Transactions) {
  const payment = occurrences(transactions).find((each) => each.recurring.id === "card")!
  return { ...payment, next: dayIn(addMonths(monthOf(payment.due), 1), payment.recurring.day) }
}

/** What investments gained or lost since this month began, and since they were bought. */
export function investmentGains() {
  const now = investedOn()
  const then = investedOn(lastDay(LAST_MONTH))
  const cost = sum(positions().map((position) => position.cost))
  return {
    cost,
    month: { amount: cents(now - then), change: changeBetween(then, now) },
    total: { amount: cents(now - cost), change: changeBetween(cost, now) },
  }
}

/** What a card has bought: what its account paid for, which leaves out pay and transfers. */
export const chargesOn = (transactions: Transactions, card: Card) =>
  transactions.filter((t) => t.account === card.account && isSpending(t))

/** Transactions by day, in the order they came. */
export function byDay(transactions: Transactions) {
  const days: { date: string; transactions: Transaction[] }[] = []
  for (const t of transactions) {
    const day = days.at(-1)
    if (day?.date === t.date) day.transactions.push(t)
    else days.push({ date: t.date, transactions: [t] })
  }
  return days
}
