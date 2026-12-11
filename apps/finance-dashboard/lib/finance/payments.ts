import { frozenCard } from "./attention"
import { accountName, accountOf } from "./balances"
import { cardPaidBy, dueBetween, occurrences } from "./bills"
import { addDays, daysBetween, monthsFrom } from "./dates"
import { cents } from "./money"
import { placeIn } from "./names"
import type { Occurrence, State, Transaction } from "./types"

/** The ids of what is made, of which only a transfer needs two. */
type Ids = [id: string, otherId: string]

/** What moving money is called in the account it leaves, and in the one it comes to. */
export const transferNames = (state: State, from: string, to: string): [string, string] =>
  accountOf(state, to)?.kind === "credit"
    ? [`${accountName(state, to)} payment`, "Payment received"]
    : [`Transfer to ${accountName(state, to)}`, `Transfer from ${accountName(state, from)}`]

/** Moves money between two accounts today: out of one and into the other. */
export function transferOf(
  state: State,
  { from, to, amount, note, settles }: { from: string; to: string; amount: number; note?: string | undefined; settles?: string | undefined },
  [out, into]: Ids
): Transaction[] {
  const [leaves, comes] = transferNames(state, from, to)
  const both = { date: state.today, category: "Transfers", status: "posted" } as const
  return [
    {
      ...both,
      id: out,
      otherSide: into,
      description: leaves,
      account: from,
      amount: -cents(amount),
      ...(note ? { note } : {}),
      ...(settles ? { settles } : {}),
    },
    {
      ...both,
      id: into,
      otherSide: out,
      description: comes,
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

/** How many days there can be between the day a bill is due and the day it is paid. */
const NEAR = 10

/** A transaction that is not there yet. What it is may still have to be said. */
type Draft = Omit<Transaction, "id" | "category"> & { category?: Transaction["category"] | undefined }

/** Whether a transaction would pay something, by its account, its name and its amount. */
function wouldPay(state: State, t: Draft, { recurring: item, amount }: Occurrence) {
  const isClose = Math.abs(Math.abs(t.amount) - amount) <= amount / 2
  // Whatever it is called, what a card is paid is its payment.
  if (t.category === "Transfers" && t.amount > 0 && cardPaidBy(state, item)?.id === t.account) return isClose
  if (item.account !== t.account || (item.kind === "income") !== t.amount > 0) return false
  const says = placeIn(`${t.description} ${t.merchant ?? ""}`)
  return [item.name, item.merchant ?? item.name].some((name) => {
    const place = placeIn(name)
    // A name of one word, such as "Gas", is in many others.
    const isItsOwn = place.trim().includes(" ")
    return says.includes(place) && (isItsOwn ? isClose : Math.abs(t.amount) === amount)
  })
}

/** What a transaction could pay, for someone to say: what it pays now, and what is still to pay from its account in the weeks around it. */
export const payableBy = (state: State, t: Transaction) =>
  dueBetween(state, addDays(t.date, -31), addDays(t.date, 31)).filter(
    ({ id, status, recurring }) =>
      id === t.settles ||
      (status !== "paid" && recurring.account === t.account && (recurring.kind === "income") === t.amount > 0)
  )

/** What each of some transactions pays, when that is something that is still to pay and is due about then. */
export function billsPaidBy(state: State, payments: Draft[]): (Occurrence | undefined)[] {
  const far = (bill: Occurrence, t: { date: string }) => Math.abs(daysBetween(bill.due, t.date))
  const unpaid = new Map<string, Set<Occurrence>>()
  const unpaidIn = (month: string) => {
    const known = unpaid.get(month) ?? new Set(occurrences(state, month).filter(({ status }) => status !== "paid"))
    unpaid.set(month, known)
    return known
  }
  return payments.map((t) => {
    const months = monthsFrom(addDays(t.date, -NEAR), addDays(t.date, NEAR)).map(unpaidIn)
    const [bill] = months
      .flatMap((bills) => [...bills])
      .filter((each) => far(each, t) <= NEAR && wouldPay(state, t, each))
      .sort((a, b) => far(a, t) - far(b, t))
    if (bill) for (const bills of months) bills.delete(bill)
    return bill
  })
}

/** Every transaction, with the bill it paid where that can be told. What comes from a bank does not say. */
export function settled(state: State): Transaction[] {
  const unsaid = state.transactions.filter(({ settles }) => !settles)
  const bills = new Map(billsPaidBy(state, unsaid).map((bill, i) => [unsaid[i], bill?.id]))
  return state.transactions.map((t) => (bills.get(t) ? { ...t, settles: bills.get(t) } : t))
}
