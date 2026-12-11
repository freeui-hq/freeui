import { accountName, accountOf, accountsOf, balanceOn } from "@/lib/finance/balances"
import { monthOf } from "@/lib/finance/dates"
import { cents, sum } from "@/lib/finance/money"
import { costOf, isSpending, thisMonth } from "@/lib/finance/spending"
import type { Account, Occurrence, Recurring, State, Transaction } from "@/lib/finance/types"
import { formatDate, formatMoney, formatPercent, formatSigned, formatWhole } from "@/lib/format"
import { accountHref, transactionsPath, type Narrow } from "@/lib/paths"

import { aMonth, aYear, monthsIn, monthsTo, within, type Period } from "../period"
import { payee } from "../question"
import { capital, list, lower, sentences } from "../say"
import type { Answer, Figure, Question, Row, Topic } from "../types"

/* What the answers about spending have in common. */

/** Where the names in a question are looked up. There are too many of some to say which there are. */
export const amongTransactions: Topic["among"] = { what: "transactions", names: () => [] }
export const amongAccounts: Topic["among"] = {
  what: "accounts",
  names: ({ accounts }) => accounts.map(({ name }) => name),
}

/** Every topic about spending takes these, so that each can follow on from any other. */
export const aboutSpending: Pick<Topic, "takes" | "among"> = {
  takes: ["categories", "merchants", "bill", "mention", "accounts", "periods", "stranger"],
  among: amongTransactions,
}

/** A question to try, in whatever the money is in. */
export const DESK = `Can I afford a ${formatWhole(400)} desk?`

export const REPORTS = { label: "Reports", href: "/reports" }
/** The transactions page, narrowed to what an answer counts. */
export const transactions = (to: Narrow = {}) => ({ label: "Transactions", href: transactionsPath(to) })

// ─── Which spending ─────────────────────────────────────────────────────────

/** Whether a question is about some of the spending, rather than all of it. */
export const isNarrow = (q: Question) => q.categories.length > 0 || q.merchants.length > 0 || q.accounts.length > 0

/** Whether it names an account of a kind. */
export const isAbout = (q: Question, kind: Account["kind"]) => q.accounts.some((account) => account.kind === kind)

function isNamed(q: Question, t: Transaction) {
  const inCategory = q.categories.some((category) => category === t.category)
  const toMerchant = q.merchants.includes(payee(t))
  const isOne = q.apart
    ? inCategory || toMerchant
    : (inCategory || !q.categories.length) && (toMerchant || !q.merchants.length)
  return isOne && (!q.accounts.length || q.accounts.some(({ id }) => id === t.account))
}

/** The spending a question is about, whenever it was. */
export const spendingOn = (q: Question, state: State) =>
  state.transactions.filter((t) => isSpending(t) && isNamed(q, t) !== (q.except && isNarrow(q)))

export const costIn = (transactions: Transaction[], when: Pick<Period, "from" | "to">) =>
  costOf(within(transactions, when))

/** Money out. The rest of what counts as spending is refunds. */
export const isOut = (t: Transaction) => t.amount < 0

/** Bills come round by themselves, so they are not bought. */
export const isBought = (t: Transaction) => isOut(t) && !t.settles

const start = ({ since }: State) => `Your transactions start on ${formatDate(since, "full")}`

/** What to say of a time that no transaction can be from. */
export function outOfSight(state: State, when: Period): Answer | null {
  if (when.to >= state.since && when.from <= state.today) return null
  return {
    text:
      when.to < state.since
        ? `${start(state)}, so I cannot see that far back.`
        : "That has not come yet, so nothing has been spent in it.",
    next: ["How much have I spent this month?", "What bills are coming up?"],
  }
}

/** What to say of months, when there has not been a whole one. */
export const noWholeMonth = (state: State): Answer => ({
  text: `${start(state)}, so there is no whole month to go by yet.`,
  next: ["How much have I spent this month?", "How much is left this month?"],
})

export const partlyInSight = (state: State, when: Period) =>
  when.from < state.since && `${start(state)}, so that is all I can count.`

// ─── How to say it ──────────────────────────────────────────────────────────

/** "You have spent" of a time that is not over, and "You spent" of one that is. */
export const youSpent = ({ today }: State, when: Period) => (when.to >= today ? "You have spent" : "You spent")

/** An account in the middle of a sentence: "Everyday checking", "your card". */
export const accountCalled = (state: State, id: string) =>
  accountOf(state, id)?.kind === "credit" ? "your card" : accountName(state, id)

/** What checking holds, what some bills take out of it, and what that leaves. Null with no account of the kind. */
export function inChecking(state: State, bills: Occurrence[] = []) {
  const accounts = accountsOf(state, "checking")
  if (!accounts.length) return null
  const holds = sum(accounts.map(({ id }) => balanceOn(state, id)))
  const takes = sum(
    bills.flatMap(({ recurring, amount }) => (accounts.some(({ id }) => id === recurring.account) ? [amount] : []))
  )
  return { holds, takes, leaves: cents(holds - takes) }
}

/** A bill in the middle of a sentence: "rent", but "Harbor Fiber". */
export const billName = ({ name, merchant }: Recurring) => (merchant ? lower(name) : name)

/** What a question is about, as a sentence puts it: " on dining", " at Juniper Market", " on everything but rent". */
export function subject(state: State, q: Question) {
  const on = [...q.categories.map(lower), ...(q.bill ? [billName(q.bill)] : [])]
  const at = q.bill ? [] : q.merchants
  if (q.except) return ` on everything but ${list([...on, ...at])}`
  const said = [on.length > 0 && `on ${list(on)}`, at.length > 0 && `at ${list(at)}`]
    .filter(Boolean)
    .join(q.apart ? " and " : " ")
  const called = [...new Set(q.accounts.map(({ id }) => accountCalled(state, id)))]
  const account = called.length > 0 && `${isAbout(q, "credit") ? "on" : "from"} ${list(called)}`
  return [said, account].map((each) => (each ? ` ${each}` : "")).join("")
}

/** The same as a heading: "Dining", "Juniper Market". */
export const heading = (state: State, q: Question) =>
  isNarrow(q)
    ? capital(
        subject(state, q)
          .replace(/^ (on|at|from) /, "")
          .replace(" and at ", " and ")
      )
    : "Spending"

type Days = Pick<Period, "from" | "to">

/** A time, as the address of the transactions page puts it. All of time goes without saying. */
export const whenOf = (state: State, when?: Days): Narrow =>
  when && (when.from > state.since || when.to < state.today) ? { from: when.from, to: when.to } : {}

/** What a question is about, as that address puts it. It has room for one of each, so two shops go unsaid. */
export const whatOf = ({ categories, merchants, accounts, except, apart }: Question): Narrow =>
  except || apart || [categories, merchants, accounts].some((all) => all.length > 1)
    ? {}
    : { category: categories[0], name: merchants[0], account: accounts[0]?.id }

/** The way to the transactions a question is about, in a time or in all of it. */
export function linkFor(q: Question, state: State, when?: Days) {
  // What went through an account was not all spent, unless it is a card.
  const other = q.accounts.find(({ kind }) => kind !== "credit")
  if (other) return { label: other.name, href: accountHref(other.id) }
  return transactions({ ...whatOf(q), ...whenOf(state, when) })
}

// ─── What to show with it ───────────────────────────────────────────────────

const rowOf = (state: State, t: Transaction): Row => ({
  label: t.description,
  note: sentences(`${formatDate(t.date, t.date < aYear(state).from ? "full" : "short")}${t.note ? "." : ""}`, t.note),
  values: [t.amount > 0 ? formatSigned(t.amount) : formatMoney(-t.amount)],
  category: t.category,
  transaction: t,
})

export const theTransactions = (state: State, title: string, found: Transaction[], count = 6): Figure => ({
  kind: "rows",
  title,
  rows: found.slice(0, count).map((t) => rowOf(state, t)),
})

/** What each category came to, the most first. */
export const byCategory = (found: Transaction[]) =>
  [...new Set(found.map((t) => t.category))]
    .map((name) => ({ name, cost: costOf(found.filter((t) => t.category === name)) }))
    .filter(({ cost }) => cost > 0)
    .sort((a, b) => b.cost - a.cost)

export function theCategories(title: string, found: Transaction[], to: Narrow): Figure {
  const parts = byCategory(found)
  const total = sum(parts.map(({ cost }) => cost))
  return {
    kind: "rows",
    title,
    rows: parts.slice(0, 6).map(({ name, cost }) => ({
      label: name,
      values: [formatPercent(cost / total), formatMoney(cost)],
      bar: cost / parts[0].cost,
      category: name,
      href: transactionsPath({ ...to, category: name }),
    })),
  }
}

/** A bar a month: the months a period covers, or the six up to its last when it covers fewer. */
export function theMonths(state: State, q: Question, all: Transaction[], when: Period): Figure {
  const last = [monthOf(when.to), thisMonth(state)].sort()[0]
  const covered = monthsIn(when)
  const count = covered.filter((month) => month <= last).length
  const months = monthsTo(state, last, count > 2 ? Math.min(12, count) : 6)
  return monthsFigure(state, q, all, months, count > 2 ? [] : covered)
}

export const monthsFigure = (
  state: State,
  q: Question,
  all: Transaction[],
  months: string[],
  marked: string[] = []
): Figure => ({
  kind: "months",
  title: `${heading(state, q)} by month`,
  months: months.map((month) => ({ month, value: costIn(all, aMonth(state, month)), marked: marked.includes(month) })),
})
