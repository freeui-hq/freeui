import { accountOf, accountsOf, balanceOn } from "./balances"
import { addMonths, monthOf } from "./dates"
import { cents, sum } from "./money"
import type { Goal, State } from "./types"

/** What the goals hold together, and what is left in savings that no goal has claimed. */
export function goalTotals(state: State) {
  const savings = sum(accountsOf(state, "savings").map(({ id }) => balanceOn(state, id)))
  const saved = sum(state.goals.map((goal) => goal.saved))
  return { savings, saved, unassigned: cents(savings - saved) }
}

/** How much of some money moved from one account to another is what the goals hold. */
export function takenFromGoals(state: State, from: string, to: string, amount: number) {
  const isSavings = (id: string) => accountOf(state, id)?.kind === "savings"
  if (!isSavings(from) || isSavings(to)) return 0
  return cents(Math.max(0, amount - Math.max(0, goalTotals(state).unassigned)))
}

/** A hundred years, in months. Which one a goal is reached in after that is not worth saying. */
const FAR = 1200

/**
 * The month a goal is reached at its monthly rate, and whether that is in time. There is no such
 * month when nothing is set aside, or when so little is that it takes more than a hundred years.
 */
export function goalOutlook(goal: Goal, today: string) {
  const now = monthOf(today)
  const left = cents(Math.max(0, goal.target - goal.saved))
  if (left === 0) return { left, reachedBy: now, isFar: false, onTrack: true, needed: 0 }
  const months = goal.monthly > 0 ? Math.ceil(left / goal.monthly) : Infinity
  const isFar = goal.monthly > 0 && months > FAR
  const reachedBy = months > FAR ? null : addMonths(now, months)
  if (!goal.by) return { left, reachedBy, isFar, onTrack: reachedBy !== null, needed: goal.monthly }
  let until = 1
  while (addMonths(now, until) < goal.by) until++
  const needed = cents(Math.ceil((left / until) * 100) / 100)
  return { left, reachedBy, isFar, onTrack: reachedBy !== null && reachedBy <= goal.by, needed }
}
