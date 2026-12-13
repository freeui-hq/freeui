import {
  balanceHistory,
  cashOn,
  inCreditOn,
  lastDays,
  netWorthOn,
  owedOn,
  weekly,
  type Point,
} from "./balances"
import { cardPaidBy, dueBetween, late, running } from "./bills"
import { addDays, daysBetween, firstDay, lastDay, sameDay } from "./dates"
import { worthOn } from "./investments"
import { cents, changeBetween, sum } from "./money"
import { wordsOf } from "./names"
import { portfolioOn } from "./portfolio"
import { inAndOut, inMonth, isIncome, isSpending, lastMonth, thisMonth } from "./spending"
import type { Account, Card, State, Transaction } from "./types"

/** Net worth, and the parts that make it up. Every share is of what you have, so that what you owe can be weighed against it. */
export function standing(state: State) {
  const cash = cashOn(state)
  const investments = portfolioOn(state)
  const owed = owedOn(state)
  const credit = inCreditOn(state)
  const have = cents(Math.max(0, cash) + investments + credit)
  const part = (amount: number) => ({ amount, share: have > 0 ? amount / have : 0 })
  return {
    netWorth: netWorthOn(state),
    before: netWorthOn(state, sameDay(state.today, -1)),
    cash: part(cash),
    investments: part(investments),
    owed: part(owed),
    credit: part(credit),
  }
}

/** What an account held at the end of every day. For a credit card it is what it owed, which is below zero when it was in credit. */
export const historyOf = (state: State, account: Account): Point[] =>
  balanceHistory(state, [account.id]).map(({ date, value }) => ({
    date,
    value: account.kind === "credit" ? cents(0 - value) : value,
  }))

/** The last months of a history. A year of days would be a thicket, so a long one keeps the ends of weeks. */
/** The least a one-off has to move to be worth marking. */
const ONE_OFF = 250

export function lastMonths(points: Point[], months: number) {
  const last = points.at(-1)?.date
  const span = last ? lastDays(points, daysBetween(sameDay(last, -months), last)) : points
  return span.length > 100 ? weekly(span) : span
}

/** As many months as lastMonths, just before them, to compare with. None when the points do not reach back that far. */
export function monthsBefore(points: Point[], months: number) {
  const last = points.at(-1)?.date
  const first = points[0]?.date
  if (!last || !first) return []
  const from = sameDay(last, -2 * months)
  const to = sameDay(last, -months)
  if (first > from) return []
  const span = points.filter(({ date }) => date >= from && date <= to)
  return span.length > 100 ? weekly(span) : span
}

/**
 * The largest things that happened once between two days, largest first: not pay, bills, or money
 * moved between accounts. Small ones are left out, so a quiet stretch has none.
 */
export const oneOffs = (state: State, from: string, to: string, count = 3) =>
  state.transactions
    .filter(
      (t) =>
        t.date >= from &&
        t.date <= to &&
        !t.settles &&
        !t.otherSide &&
        t.category !== "Transfers" &&
        Math.abs(t.amount) >= ONE_OFF
    )
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount) || b.date.localeCompare(a.date))
    .slice(0, count)

/** Money into and out of an account in a month. */
export const moved = (state: State, { id }: Account, month = thisMonth(state)) =>
  movedBy(inMonth(state.transactions, month).filter((t) => t.account === id))

/** What some of an account's transactions moved into it and out of it, transfers included. Both are above zero. */
export function movedBy(own: Transaction[]) {
  const { income, spending } = inAndOut(own)
  const transfers = (way: 1 | -1) =>
    own.map((t) => (t.category === "Transfers" ? Math.max(0, t.amount * way) : 0))
  return { in: sum([income, ...transfers(1)]), out: sum([spending, ...transfers(-1)]) }
}

/** Whether something that came in is interest, as far as it says. */
export const isInterest = (t: Transaction) => isIncome(t) && wordsOf(t.description).includes(" interest ")

/** What a savings account has earned since the year began. */
export const interestThisYear = ({ transactions, today }: State, { id }: Account) =>
  sum(
    transactions
      .filter((t) => t.account === id && isInterest(t) && t.date.slice(0, 4) === today.slice(0, 4))
      .map((t) => t.amount)
  )

/** How much of a credit card's limit is used. A card that is in credit uses none of it. */
export function creditUsed(state: State, card: Account) {
  const { limit = 0 } = card
  const owed = owedOn(state, state.today, [card])
  const credit = inCreditOn(state, state.today, [card])
  return { owed, credit, limit, left: cents(limit - owed), used: limit > 0 ? owed / limit : 0 }
}

/**
 * A credit card's payment, and the day of the one after it: one that is late, this month's or the
 * next. Null when nothing pays it off by the month.
 */
export function cardPayment(state: State, card: Account) {
  const item = running(state).find((each) => cardPaidBy(state, each)?.id === card.id)
  const coming = dueBetween(state, firstDay(thisMonth(state)), addDays(state.today, 62))
  const [payment, ...others] = [...late(state), ...coming].filter(({ recurring }) => recurring === item)
  return payment ? { ...payment, next: others.find(({ due }) => due > payment.due)?.due } : null
}

/** What is owned in an account gained or lost since this month began, and since it was bought. */
export function investmentGains(state: State, { id }: Account) {
  const held = state.holdings.filter((holding) => holding.account === id)
  const [now, then] = [state.today, lastDay(lastMonth(state))].map((date) => worthOn(state, held, date))
  const cost = sum(held.map((holding) => holding.cost))
  return {
    cost,
    month: { amount: cents(now - then), change: changeBetween(then, now) },
    total: { amount: cents(now - cost), change: changeBetween(cost, now) },
  }
}

/** What a card has bought: what its account paid for, which leaves out pay and transfers. */
export const chargesOn = (transactions: Transaction[], card: Card) =>
  transactions.filter((t) => t.account === card.account && isSpending(t))

/** What goes when an account does: all that went through it, what comes out of it or into it every month, its cards and its holdings. */
export const belongingTo = ({ transactions, recurring, cards, holdings }: State, id: string) => ({
  transactions: transactions.filter((t) => t.account === id),
  recurring: recurring.filter((item) => item.account === id || (item.kind === "transfer" && item.to === id)),
  cards: cards.filter((card) => card.account === id),
  holdings: holdings.filter((holding) => holding.account === id),
})

/** What the card of an account is called. */
export const cardName = (account: string) => (/\bcard$/i.test(account) ? account : `${account} card`)

/** Transactions by day, in the order they came. */
export function byDay(transactions: Transaction[]) {
  const days: { date: string; transactions: Transaction[] }[] = []
  for (const t of transactions) {
    const day = days.at(-1)
    if (day?.date === t.date) day.transactions.push(t)
    else days.push({ date: t.date, transactions: [t] })
  }
  return days
}
