import { frozenCard } from "./attention"
import { accountName, accountOf } from "./balances"
import { occurrences } from "./bills"
import { addDays } from "./dates"
import { cents } from "./money"
import type { Occurrence, State, Transaction } from "./types"

/** The ids of what is made, of which only a transfer needs two. */
type Ids = [id: string, otherId: string]

/** Moves money between two accounts today: out of one and into the other. */
export function transferOf(
  state: State,
  { from, to, amount, note, settles }: { from: string; to: string; amount: number; note?: string | undefined; settles?: string | undefined },
  [out, into]: Ids
): Transaction[] {
  const isCard = accountOf(state, to)?.kind === "credit"
  const both = { date: state.today, category: "Transfers", status: "posted" } as const
  return [
    {
      ...both,
      id: out,
      otherSide: into,
      description: isCard ? `${accountName(state, to)} payment` : `Transfer to ${accountName(state, to)}`,
      account: from,
      amount: -cents(amount),
      ...(note ? { note } : {}),
      ...(settles ? { settles } : {}),
    },
    {
      ...both,
      id: into,
      otherSide: out,
      description: isCard ? "Payment received" : `Transfer from ${accountName(state, from)}`,
      account: to,
      amount: cents(amount),
    },
  ]
}

/** Pays a bill from its account today. Pay comes into its account instead. */
export function paymentOf(state: State, { id, recurring, amount }: Occurrence, ids: Ids): Transaction[] {
  const { name, kind, merchant, category, account } = recurring
  if (kind === "transfer") return transferOf(state, { from: account, to: recurring.to, amount, settles: id }, ids)
  return [
    {
      id: ids[0],
      date: state.today,
      description: name,
      ...(merchant ? { merchant } : {}),
      category,
      account,
      amount: kind === "income" ? cents(amount) : -cents(amount),
      status: "posted",
      settles: id,
    },
  ]
}

/** What has paid itself from a day to today, each on the day it was due. Pay is left for people to say that it came. */
export function paidSince(state: State, first: string) {
  const paid: Transaction[] = []
  for (let today = first; today <= state.today; today = addDays(today, 1)) {
    const then = { ...state, today, transactions: [...paid, ...state.transactions] }
    for (const bill of occurrences(then)) {
      const { autopay, kind } = bill.recurring
      if (bill.due !== today || bill.status !== "due" || !autopay || kind === "income" || frozenCard(then, bill)) continue
      paid.push(...paymentOf(then, bill, [`paid-${bill.id}`, `paid-in-${bill.id}`]))
    }
  }
  return paid
}
