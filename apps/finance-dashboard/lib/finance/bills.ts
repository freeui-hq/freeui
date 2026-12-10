import { accountOf, owedOn } from "./balances"
import { addDays, addMonths, dayIn, firstDay, isWeekend, monthOf } from "./dates"
import { sum } from "./money"
import { thisMonth } from "./spending"
import type { Occurrence, Recurring, State } from "./types"

/** What it is expected to come to in a month. */
const amountIn = (item: Recurring, month: string) => item.amounts?.[month] ?? item.amount

/** The credit card that something pays off, if that is what it does. */
export function cardPaidBy(state: State, item: Recurring) {
  const account = item.kind === "transfer" ? accountOf(state, item.to) : undefined
  return account?.kind === "credit" ? account : undefined
}

/** Whether it is owed to someone else: a bill, a subscription, or what a card has borrowed. */
export const isOwed = (state: State, item: Recurring) =>
  item.kind === "bill" || item.kind === "subscription" || cardPaidBy(state, item) !== undefined

/** Every recurring payment's turn in a month, in order of the day. Nobody knows of any from before the first day. */
export function occurrences(state: State, month = thisMonth(state)): Occurrence[] {
  const { today, since } = state
  return state.recurring
    .flatMap((item): Occurrence[] => {
      const id = `${item.id}:${month}`
      let due = dayIn(month, item.day)
      // Pay that would land on a weekend arrives on the Monday.
      if (item.kind === "income") while (isWeekend(due)) due = addDays(due, 1)

      const paidBy = state.transactions.find((t) => t.settles === id)
      if (!paidBy && due < since) return []
      const card = cardPaidBy(state, item)
      // What a card will owe in a month that has not come is not known yet.
      if (card && !paidBy && month !== thisMonth(state)) return []
      const amount = paidBy ? Math.abs(paidBy.amount) : card ? owedOn(state, today, [card]) : amountIn(item, month)
      const passed = item.kind === "income" ? "expected" : "overdue"
      const status = paidBy ? "paid" : due < today ? passed : item.autopay && due > today ? "scheduled" : "due"
      return [{ id, recurring: item, due, amount, status, ...(paidBy ? { paidBy } : {}) }]
    })
    .sort((a, b) => a.due.localeCompare(b.due) || b.amount - a.amount)
}

/** Every recurring payment that falls due from one day to another, in order. */
export function dueBetween(state: State, from: string, to: string) {
  const found: Occurrence[] = []
  for (let month = monthOf(from); month <= monthOf(to); month = addMonths(month, 1)) {
    found.push(...occurrences(state, month))
  }
  return found.filter(({ due }) => due >= from && due <= to)
}

/** Everything that should have been paid by now and was not, oldest first. Whatever counts what is late counts this. */
export const late = (state: State) =>
  dueBetween(state, state.since, state.today).filter(({ status }) => status === "overdue")

/** What checking still has to pay, from anything overdue to the first of next month. */
export function upcomingBills(state: State) {
  const until = firstDay(addMonths(thisMonth(state), 1))
  return [...occurrences(state), ...occurrences(state, monthOf(until))].filter(
    ({ recurring: item, status, due }) =>
      status !== "paid" &&
      due <= until &&
      accountOf(state, item.account)?.kind === "checking" &&
      isOwed(state, item)
  )
}

/** The next pay to arrive. */
export const nextPay = (state: State): Occurrence | undefined =>
  [...occurrences(state), ...occurrences(state, addMonths(thisMonth(state), 1))].find(
    ({ recurring: item, due }) => item.kind === "income" && due > state.today
  )

/** The last pay that came. */
export const lastPay = ({ recurring, transactions }: State) =>
  transactions.find((t) => recurring.some(({ id, kind }) => kind === "income" && t.settles?.startsWith(`${id}:`)))

/** What subscriptions and bills come to in a year. */
export const yearlyCost = ({ recurring }: State, kind: "bill" | "subscription") =>
  sum(recurring.filter((item) => item.kind === kind).map((item) => item.amount * 12))
