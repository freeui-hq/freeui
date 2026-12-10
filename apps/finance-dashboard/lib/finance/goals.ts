import { accountsOf, balanceOn } from "./balances"
import { addMonths, monthOf } from "./dates"
import { cents, sum } from "./money"
import type { Goal, State } from "./types"

/** What the goals hold together, and what is left in savings that no goal has claimed. */
export function goalTotals(state: State) {
  const savings = sum(accountsOf(state, "savings").map(({ id }) => balanceOn(state, id)))
  const saved = sum(state.goals.map((goal) => goal.saved))
  return { savings, saved, unassigned: cents(savings - saved) }
}

/** The month a goal is reached at its monthly rate, and whether that is in time. */
export function goalOutlook(goal: Goal, today: string) {
  const left = cents(Math.max(0, goal.target - goal.saved))
  if (left === 0) return { left, reachedBy: monthOf(today), onTrack: true, needed: 0 }
  const reachedBy = goal.monthly > 0 ? addMonths(monthOf(today), Math.ceil(left / goal.monthly)) : null
  if (!goal.by) return { left, reachedBy, onTrack: reachedBy !== null, needed: goal.monthly }
  let months = 1
  while (addMonths(monthOf(today), months) < goal.by) months++
  return { left, reachedBy, onTrack: reachedBy !== null && reachedBy <= goal.by, needed: cents(Math.ceil((left / months) * 100) / 100) }
}
