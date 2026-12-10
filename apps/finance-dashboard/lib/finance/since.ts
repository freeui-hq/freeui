import { sameDay } from "./dates"
import type { State } from "./types"

/** The furthest back that anything can be from, which is ten years. */
export const furthestBack = ({ today }: Pick<State, "today">) => sameDay(today, -120)

/**
 * What changes when there is something from before the first day, which is the first day then. What
 * was said of the first day before is still said of that day: what the accounts held, and that
 * nothing was due earlier.
 */
export function reachBack({ since, accounts, recurring }: State, dates: string[]): Partial<State> {
  const first = dates.reduce((first, date) => (date < first ? date : first), since)
  if (first === since) return {}
  return {
    since: first,
    accounts: accounts.map((account) => ({ since, ...account })),
    recurring: recurring.map((item) => ({ from: since, ...item })),
  }
}
