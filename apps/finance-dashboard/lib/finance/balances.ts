import { addDays, dateOf, dayNumber, sameDay, weekdayOf } from "./dates"
import { worthOn } from "./investments"
import { cents, changeBetween, hasPercent, sum } from "./money"
import type { Account, State, Transaction } from "./types"

export type Point = { date: string; value: number }

export const accountOf = ({ accounts }: State, id: string) => accounts.find((account) => account.id === id)
export const accountName = (state: State, id: string) => accountOf(state, id)?.name ?? id

/** Every account's name, by its id. Two of one name are numbered, where there is nothing else to tell them apart by. */
export function accountLabels({ accounts }: State) {
  return new Map(
    accounts.map(({ id, name }) => {
      const twins = accounts.filter((account) => account.name === name)
      return [id, twins.length > 1 ? `${name} ${twins.findIndex((twin) => twin.id === id) + 1}` : name]
    })
  )
}

/** The accounts of some kinds. */
export const accountsOf = ({ accounts }: State, ...kinds: Account["kind"][]) =>
  accounts.filter((account) => kinds.includes(account.kind))

/** Whether there are two accounts to move money between. It comes from checking or savings, and goes to any. */
export const canMove = (state: State) => accountsOf(state, "checking", "savings").length > 0 && state.accounts.length > 1

/**
 * What an account held the night before the first day. When its opening balance is from a later one,
 * what went through it until then is in that balance, and comes out of it again.
 */
function heldAtFirst({ transactions }: State, { id, opening, since }: Account) {
  if (!since) return opening
  return opening - sum(transactions.filter((t) => t.account === id && t.date < since).map((t) => t.amount))
}

/**
 * What an account held at the end of a day: what it opened with, what moved, and what its holdings
 * were worth. A credit card's balance is what it owes, below zero.
 */
export function balanceOn(state: State, id: string, date = state.today) {
  const account = accountOf(state, id)
  let balance = account ? heldAtFirst(state, account) : 0
  for (const t of state.transactions) if (t.account === id && t.date <= date) balance += t.amount
  return cents(balance + worthOn(state, heldIn(state, [id]), date))
}

const heldIn = ({ holdings }: State, ids: string[]) => holdings.filter((holding) => ids.includes(holding.account))

/** The opening balance of an account that holds so much today, whatever has gone through it. */
export function openingFor(state: State, id: string, holds: number): Pick<Account, "opening" | "since"> {
  const { today, transactions } = state
  const moved = sum(transactions.filter((t) => t.account === id && t.date === today).map((t) => t.amount))
  return { opening: cents(holds - moved - worthOn(state, heldIn(state, [id]), today)), since: today }
}

/**
 * Some accounts, where the one that a transaction went through holds what it did before the
 * transaction was found to be from another day. An account's balance is for one day, so it has in
 * it what is from before that, and what is from after comes on top.
 */
export const keepBalance = (accounts: Account[], was: Transaction, is: Transaction) =>
  accounts.map((account) => {
    const { id, opening, since = "" } = account
    const isOnTop = (t: Transaction) => t.date >= since
    if (id !== was.account || id !== is.account || isOnTop(was) === isOnTop(is)) return account
    return { ...account, opening: cents(opening + (isOnTop(was) ? was.amount : -is.amount)) }
  })

/** What some accounts held together at the end of a day. */
const together = (state: State, accounts: Account[], date: string) =>
  sum(accounts.map(({ id }) => balanceOn(state, id, date)))

export const cashOn = (state: State, date = state.today) =>
  together(state, accountsOf(state, "checking", "savings"), date)

/** What the credit cards owe: all of them, or some. One that is in credit owes nothing. */
export const owedOn = (state: State, date = state.today, cards = accountsOf(state, "credit")) =>
  sum(cards.map(({ id }) => Math.max(0, 0 - balanceOn(state, id, date))))

/** What the credit cards are in credit by, when they were paid more than they owed: all of them, or some. */
export const inCreditOn = (state: State, date = state.today, cards = accountsOf(state, "credit")) =>
  sum(cards.map(({ id }) => Math.max(0, balanceOn(state, id, date))))

export const netWorthOn = (state: State, date = state.today) => together(state, state.accounts, date)

/** What some accounts held together at the end of every day, from the night before the first to today. */
export function balanceHistory(state: State, ids: string[]): Point[] {
  const moved = new Map<string, number>()
  for (const t of state.transactions) {
    if (ids.includes(t.account)) moved.set(t.date, (moved.get(t.date) ?? 0) + t.amount)
  }
  const holdings = heldIn(state, ids)
  let balance = sum(state.accounts.filter(({ id }) => ids.includes(id)).map((account) => heldAtFirst(state, account)))
  const first = dayNumber(state.since) - 1
  return Array.from({ length: dayNumber(state.today) - first + 1 }, (_, i) => {
    const date = dateOf(first + i)
    balance += moved.get(date) ?? 0
    return { date, value: cents(balance + worthOn(state, holdings, date)) }
  })
}

/** Net worth at the end of every day. */
export const netWorthHistory = (state: State) =>
  balanceHistory(
    state,
    state.accounts.map(({ id }) => id)
  )

/** Thins daily points to their two ends and the Fridays between, so a year draws as a calm line. */
export const weekly = (points: Point[]) =>
  points.filter(({ date }, i) => i === 0 || i === points.length - 1 || weekdayOf(date) === 5)

/** The points from some days back to the last. */
export function lastDays(points: Point[], days: number) {
  const last = points.at(-1)?.date
  return last ? points.filter((point) => point.date >= addDays(last, -days)) : points
}

export type AccountSummary = Account & {
  balance: number
  /**
   * Against the same day a month ago, as a fraction. For a credit card, the change in what it owes.
   * Null when nothing is known of that day, or there was nothing in it.
   */
  change: number | null
  /** The last ninety days. */
  history: Point[]
}

/** The first day anything is known of an account: the one its opening balance is for, or an earlier one something went through it on. */
const knownSince = ({ since, transactions }: State, account: Account) =>
  transactions.reduce((first, t) => (t.account === account.id && t.date < first ? t.date : first), account.since ?? since)

export function accountSummary(state: State, account: Account): AccountSummary {
  const balance = balanceOn(state, account.id)
  const at = (date: string) =>
    account.kind === "credit" ? owedOn(state, date, [account]) : balanceOn(state, account.id, date)
  const monthAgo = sameDay(state.today, -1)
  const [then, now] = [at(monthAgo), at(state.today)]
  return {
    ...account,
    balance,
    change: knownSince(state, account) <= monthAgo && hasPercent(then, now) ? changeBetween(then, now) : null,
    history: lastDays(balanceHistory(state, [account.id]), 90),
  }
}

export const accountSummaries = (state: State) => state.accounts.map((account) => accountSummary(state, account))

/**
 * The least that the height of a line stands for, so that a small change looks small: a tenth of
 * what there is. What is invested seldom moves by as much, so for that it is a fiftieth.
 */
export const leastRange = (values: number[], kind?: Account["kind"]) =>
  Math.max(0, ...values.map(Math.abs)) / (kind === "brokerage" ? 50 : 10)
