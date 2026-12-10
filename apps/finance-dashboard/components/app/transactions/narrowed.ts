import { monthAsked, type Asked } from "@/lib/address"
import { firstDay, isDay, lastDay } from "@/lib/finance/dates"
import { firstMonth } from "@/lib/finance/planning"
import { within } from "@/lib/finance/reports"
import { thisMonth } from "@/lib/finance/spending"
import type { State } from "@/lib/finance/types"

/** The days an address asks for: a month, or from one day to another. Null when it asks for none. */
function daysAsked(asked: Asked, state: State) {
  const month = monthAsked(asked, firstMonth(state), thisMonth(state))
  if (month) return { from: firstDay(month), to: lastDay(month) }
  const [from, to] = ["from", "to"].map((name) => asked.get(name)).map((day) => (day && isDay(day) ? day : null))
  return from || to ? { from: from ?? state.since, to: to ?? state.today } : null
}

/** What the page narrows its list to before the table does, by what its address asks for, and what that leaves. */
export function narrowed(asked: Asked, state: State) {
  const name = asked.get("name")
  const days = daysAsked(asked, state)
  const called = state.transactions.filter((t) => !name || t.description === name || t.merchant === name)
  return { name, days, listed: days ? within(called, days) : called }
}
