import { accountOf, owedOn } from "./balances"
import { addDays, dayIn, isWeekend, monthsFrom } from "./dates"
import { sum } from "./money"
import { inMonth, thisMonth } from "./spending"
import type { Account, Occurrence, Recurring, State, Transaction } from "./types"

/** What it is expected to come to in a month. */
const amountIn = (item: Recurring, month: string) => item.amounts?.[month] ?? item.amount

/** The credit card that something pays off, if that is what it does. */
export function cardPaidBy(state: State, item: Recurring) {
  const account = item.kind === "transfer" ? accountOf(state, item.to) : undefined
  return account?.kind === "credit" ? account : undefined
}

/** What a card's payment in a month comes to: all that was paid to the card or, until then, what it owes. */
function cardAmount(state: State, card: Account, month: string, paidBy: Transaction | undefined) {
  // What it will owe in a month that has not come is not known yet.
  if (!paidBy) return month === thisMonth(state) ? owedOn(state, state.today, [card]) : 0
  const payments = inMonth(state.transactions, month).filter((t) => t.account === card.id && t.category === "Transfers")
  return sum(payments.map((t) => Math.max(0, t.amount))) || Math.abs(paidBy.amount)
}

/** Whether it is owed to someone else: a bill, a subscription, or what a card has borrowed. */
export const isOwed = (state: State, item: Recurring) =>
  item.kind === "bill" || item.kind === "subscription" || cardPaidBy(state, item) !== undefined

/** The recurring payments that have not been stopped. */
export const running = ({ recurring, today }: State) => recurring.filter(({ until }) => !until || until >= today)

/** The day something recurring is due in a month. Pay that would land on a weekend arrives on the Monday. */
function dueIn(month: string, { kind, day }: Pick<Recurring, "kind" | "day">) {
  let due = dayIn(month, day)
  if (kind === "income") while (isWeekend(due)) due = addDays(due, 1)
  return due
}

/** The next day something recurring is due, which may be today. */
export const nextDue = ({ today }: State, item: Pick<Recurring, "kind" | "day">) =>
  monthsFrom(today, addDays(today, 62))
    .map((month) => dueIn(month, item))
    .find((due) => due >= today)!

/** Every recurring payment's turn in a month, in order of the day. Nobody knows of any from before the first day. */
export function occurrences(state: State, month = thisMonth(state)): Occurrence[] {
  const { today, since } = state
  return state.recurring
    .flatMap((item): Occurrence[] => {
      const id = `${item.id}:${month}`
      const due = dueIn(month, item)
      const paidBy = state.transactions.find((t) => t.settles === id)
      // What was paid stays, whenever it began and ended.
      if (!paidBy && (due < (item.from ?? since) || (item.until && due > item.until))) return []
      const card = cardPaidBy(state, item)
      const amount = card
        ? cardAmount(state, card, month, paidBy)
        : paidBy
          ? Math.abs(paidBy.amount)
          : amountIn(item, month)
      // A card that owes nothing has nothing to pay.
      if (card && amount === 0) return []
      const passed = item.kind === "income" ? "expected" : "overdue"
      const status = paidBy ? "paid" : due < today ? passed : item.autopay && due > today ? "scheduled" : "due"
      return [{ id, recurring: item, due, amount, status, ...(paidBy ? { paidBy } : {}) }]
    })
    .sort((a, b) => a.due.localeCompare(b.due) || b.amount - a.amount)
}

/** Every recurring payment that falls due from one day to another, in order. */
export const dueBetween = (state: State, from: string, to: string) =>
  monthsFrom(from, to)
    .flatMap((month) => occurrences(state, month))
    .filter(({ due }) => due >= from && due <= to)

/** Everything that should have been paid by now and was not, oldest first. Whatever counts what is late counts this. */
export const late = (state: State) =>
  dueBetween(state, state.since, state.today).filter(({ status }) => status === "overdue")

/** When one of them is next to be paid. It has passed when that is late. */
export const nextUnpaid = (state: State, id: string) =>
  [...late(state), ...dueBetween(state, state.today, addDays(state.today, 62))].find(
    ({ recurring, status }) => recurring.id === id && status !== "paid"
  )?.due

/** Everything to pay in the next thirty days, after anything late: bills, subscriptions and what cards owe. */
export const upcomingBills = (state: State) =>
  [
    ...late(state),
    ...dueBetween(state, state.today, addDays(state.today, 30)).filter(({ status }) => status !== "paid"),
  ].filter(({ recurring }) => isOwed(state, recurring))

/** The next pay to arrive. */
export const nextPay = (state: State): Occurrence | undefined =>
  dueBetween(state, addDays(state.today, 1), addDays(state.today, 62)).find(({ recurring }) => recurring.kind === "income")

/** The last pay that came. */
export const lastPay = ({ recurring, transactions }: State) =>
  transactions.find((t) => recurring.some(({ id, kind }) => kind === "income" && t.settles?.startsWith(`${id}:`)))

/** What subscriptions and bills come to in a year. */
export const yearlyCost = (state: State, kind: "bill" | "subscription") =>
  sum(running(state).filter((item) => item.kind === kind).map((item) => item.amount * 12))
