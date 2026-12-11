import { sameDay } from "./dates"
import type { State, Transaction } from "./types"

/** The furthest back that anything can be from, which is ten years. */
export const furthestBack = ({ today }: Pick<State, "today">) => sameDay(today, -120)

/**
 * What is different with other transactions: these and, when the oldest is from before someone
 * began, the first day. What was said of the day they began is still said of that day: what the
 * accounts held, and that nothing was due earlier.
 */
export function withTransactions(state: State, transactions: Transaction[]): Partial<State> {
  const { since, began = since, accounts, recurring } = state
  const first = transactions.reduce((first, { date }) => (date < first ? date : first), began)
  if (first === since) return { transactions }
  return {
    transactions,
    since: first,
    began,
    accounts: accounts.map((account) => ({ since: began, ...account })),
    recurring: recurring.map((item) => ({ from: began, ...item })),
  }
}
