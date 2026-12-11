import { sameDay } from "./dates"
import type { State, Transaction } from "./types"

/** The furthest back that anything can be from, which is ten years. */
export const furthestBack = ({ today }: Pick<State, "today">) => sameDay(today, -120)

/** Transactions of the same day keep the order they arrived in. */
const newestFirst = (transactions: Transaction[]) =>
  [...transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

/**
 * What is different with other transactions: these, the newest first, and the first day when the
 * oldest is from before someone began. What was said of the day they began is still said of that
 * day: what the accounts held, and that nothing was due earlier.
 */
export function withTransactions(state: State, all: Transaction[]): Partial<State> {
  const { since, accounts, recurring } = state
  const began = state.began ?? since
  const transactions = newestFirst(all)
  const oldest = transactions.at(-1)?.date ?? began
  const first = oldest < began ? oldest : began
  if (first === since) return { transactions }
  return {
    transactions,
    since: first,
    began,
    accounts: accounts.map((account) => ({ since: began, ...account })),
    recurring: recurring.map((item) => ({ from: began, ...item })),
  }
}
