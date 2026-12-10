import { TODAY } from "@/lib/config"

import { owedOn } from "./balances"
import { addDays, addMonths, dayIn, firstDay, isWeekend, monthOf } from "./dates"
import { sum } from "./money"
import { amountIn, payday, recurring } from "./sample/ledger"
import { THIS_MONTH } from "./spending"
import type { Occurrence, State } from "./types"

type Transactions = State["transactions"]

/** Every recurring payment's turn in a month, in order of the day. */
export function occurrences(transactions: Transactions, month = THIS_MONTH): Occurrence[] {
  return recurring
    .flatMap((item): Occurrence[] => {
      const id = `${item.id}:${month}`
      let due = dayIn(month, item.day)
      // Pay that would land on a weekend arrives on the Monday.
      if (item.kind === "income") while (isWeekend(due)) due = addDays(due, 1)

      const paidBy = transactions.find((t) => t.settles === id)
      const isCard = item.id === "card"
      // What the card will owe in a month that has not come is not known yet.
      if (isCard && !paidBy && month !== THIS_MONTH) return []
      const amount = paidBy && isCard ? Math.abs(paidBy.amount) : isCard ? owedOn(transactions) : amountIn(item, month)
      const status = paidBy ? "paid" : due < TODAY ? "overdue" : item.autopay && due > TODAY ? "scheduled" : "due"
      return [{ id, recurring: item, due, amount, status, ...(paidBy ? { paidBy } : {}) }]
    })
    .sort((a, b) => a.due.localeCompare(b.due) || b.amount - a.amount)
}

/** What checking still has to pay, from anything overdue to the first of next month. */
export function upcomingBills(transactions: Transactions) {
  const until = firstDay(addMonths(THIS_MONTH, 1))
  return [...occurrences(transactions), ...occurrences(transactions, monthOf(until))].filter(
    ({ recurring: item, status, due }) =>
      status !== "paid" && due <= until && item.account === "checking" && (item.kind === "bill" || item.id === "card")
  )
}

/** The next day pay arrives. */
export function nextPayday() {
  let date = addDays(TODAY, 1)
  while (!payday(date)) date = addDays(date, 1)
  return date
}

/** What subscriptions and bills come to in a year. */
export const yearlyCost = (kind: "bill" | "subscription") =>
  sum(recurring.filter((item) => item.kind === kind).map((item) => item.amount * 12))
