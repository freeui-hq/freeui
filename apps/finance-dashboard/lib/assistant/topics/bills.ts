import { TODAY } from "@/lib/config"
import { balanceOn } from "@/lib/finance/balances"
import { nextPayday, occurrences, upcomingBills, yearlyCost } from "@/lib/finance/bills"
import { addDays, addMonths, daysBetween } from "@/lib/finance/dates"
import { cents, sum } from "@/lib/finance/money"
import { recurring } from "@/lib/finance/sample/ledger"
import { THIS_MONTH } from "@/lib/finance/spending"
import type { Occurrence, State } from "@/lib/finance/types"
import { formatDate, formatMoney, until } from "@/lib/format"

import { aDay, aMonth, dayName, monthIn, monthName, monthsIn, type Period } from "../period"
import { capital, money, sentences, some } from "../say"
import type { Answer, Row, Topic } from "../types"
import { accountCalled, billName } from "./parts"

/* What goes out by itself. */

export const BILLS = { label: "Bills", href: "/bills" }

/** "Harbor Fiber, $65.00," */
const named = ({ recurring: item, amount }: Occurrence) => `${capital(billName(item))}, ${money(amount)},`

const overdue = (bill: Occurrence) => `${named(bill)} is ${some(daysBetween(bill.due, TODAY), "day")} overdue.`

const paysItself = ({ recurring: item }: Occurrence) =>
  item.autopay ? `It pays itself from ${accountCalled(item.account)}.` : "You pay this one yourself."

/** Why a payment was not taken, when a frozen card is why. */
function frozenFor(state: State, bill: Occurrence) {
  const card = state.cards.find((each) => each.frozen && each.account === bill.recurring.account)
  return card && `Your ${card.kind} card is frozen, so it could not be taken.`
}

const row = ({ recurring: item, due, amount, status, paidBy }: Occurrence): Row => ({
  label: item.name,
  note: {
    paid: `Paid ${formatDate(paidBy?.date ?? due)}`,
    overdue: `Overdue since ${formatDate(due)}`,
    scheduled: `${formatDate(due)}, pays itself`,
    due: formatDate(due),
  }[status],
  values: [formatMoney(amount)],
  category: item.category,
  alert: status === "overdue",
})

const total = (found: Occurrence[]) => sum(found.map((bill) => bill.amount))

/** Everything that goes out in a period: bills, subscriptions and the card's payment. */
const billsIn = (when: Period, state: State) =>
  monthsIn(when)
    .flatMap((month) => occurrences(state.transactions, month))
    .filter(
      ({ recurring: item, due }) => item.kind !== "income" && item.id !== "save" && due >= when.from && due <= when.to
    )

/** "What bills are coming up?", "Is anything overdue?" and "How much are my bills a month?" */
export const bills: Topic = {
  hears: (q) =>
    q.cues.has("overdue") ||
    (q.cues.has("bill") &&
      (!q.cues.has("spend") || q.cues.has("biggest") || / fixed costs /.test(q.words)) &&
      q.categories.every((category) => category === "Bills")),
  takes: ["periods", "stranger"],
  among: { what: "bills", names: () => recurring.filter((item) => item.kind === "bill").map((item) => item.name) },
  answer(q, state) {
    if (q.cues.has("overdue")) return late(state)
    if ((q.cues.has("rate") || q.cues.has("biggest") || / fixed costs /.test(q.words)) && !q.periods.length)
      return cost()
    const when = q.periods[0] && comingOrGone(q.periods[0], q.words)
    if (when && when.to < TODAY) return paid(when, state)

    const payDate = !when && q.cues.has("pay") ? nextPayday() : null
    const found = when
      ? billsIn(when, state).filter((bill) => bill.status !== "paid")
      : upcomingBills(state.transactions).filter((bill) => !payDate || bill.due < payDate)
    const by = payDate
      ? `before you are paid on ${dayName(payDate)}`
      : when
        ? when.says.replace("so far ", "")
        : `by ${dayName(found.at(-1)?.due ?? TODAY)}`
    const next = ["When do I get paid?", "How much are my bills a month?"]
    if (!found.length) return { text: `You have nothing to pay ${by}.`, link: BILLS, next }

    const coming = found.find((bill) => bill.status !== "overdue")
    const checking = balanceOn(state.transactions, "checking")
    const spare = cents(checking - total(found))
    return {
      text: sentences(
        found.length === 1
          ? `You have one payment to make ${by}: ${capital(billName(found[0].recurring))}, ${money(found[0].amount)}.`
          : `You have ${found.length} payments to make ${by}, ${money(total(found))} in all.`,
        ...found.filter((bill) => bill.status === "overdue").map(overdue),
        found.length > 1 &&
          coming &&
          `${coming === found[0] ? "The first" : "The next"} is ${named(coming)} on ${dayName(coming.due)}.`,
        !when &&
          `Checking holds ${money(checking)}, ${spare < 0 ? `${money(-spare)} too little` : `enough for all of it with ${money(spare)} to spare`}.`
      ),
      figure: { kind: "rows", title: "To pay", rows: found.map(row) },
      link: BILLS,
      next,
    }
  },
}

/** "Bills in January" are the next January's when that is near, and "due on Friday" is next Friday. */
function comingOrGone(when: Period, words: string): Period {
  if (/ (did|paid|last|was|were) /.test(words) || when.to >= TODAY) return when
  const isWeekday = when.from === when.to && / (sun|mon|tues|wednes|thurs|fri|satur)day /.test(words)
  if (isWeekday) return aDay(addDays(when.from, 7))
  const month = monthIn(when)
  const ahead = month && addMonths(month, 12)
  return ahead && ahead <= addMonths(THIS_MONTH, 3) ? aMonth(ahead) : when
}

function cost(): Answer {
  const all = recurring.filter((item) => item.kind === "bill").sort((a, b) => b.amount - a.amount)
  const [biggest] = all
  return {
    text: sentences(
      `Your bills come to ${money(yearlyCost("bill") / 12)} a month, or ${money(yearlyCost("bill"))} a year.`,
      biggest && `The biggest is ${billName(biggest)}, at ${money(biggest.amount)}.`
    ),
    figure: {
      kind: "rows",
      title: "Bills, a month",
      rows: all.map(({ name, amount, category }) => ({ label: name, values: [formatMoney(amount)], category })),
    },
    link: BILLS,
    next: ["What bills are coming up?", "What subscriptions do I have?"],
  }
}

function late(state: State): Answer {
  const near = upcomingBills(state.transactions)
  const found = near.filter((bill) => bill.status === "overdue")
  const coming = near.find((bill) => bill.status !== "overdue")
  return {
    text: found.length
      ? sentences("Yes.", ...found.map(overdue), frozenFor(state, found[0]))
      : sentences("Nothing is overdue.", coming && `Next is ${named(coming)} on ${dayName(coming.due)}.`),
    figure: found.length ? { kind: "rows", title: "Overdue", rows: found.map(row) } : undefined,
    link: BILLS,
    next: ["What bills are coming up?", "Is my debit card frozen?"],
  }
}

function paid(when: Period, state: State): Answer {
  const found = billsIn(when, state).filter((bill) => bill.status === "paid" && bill.recurring.id !== "card")
  return {
    text: found.length
      ? `You paid ${some(found.length, "bill")} ${when.says}, ${money(total(found))} in all.`
      : `You paid no bills ${when.says}.`,
    figure: found.length ? { kind: "rows", title: `Paid ${when.says}`, rows: found.slice(0, 9).map(row) } : undefined,
    link: BILLS,
    next: ["What bills are coming up?", "How much are my bills a month?"],
  }
}

/** "When is my rent due?", "Have I paid the gym?" and "Do I have enough for the internet?" */
export const oneBill: Topic = {
  hears: (q) =>
    (q.bill !== null && (!q.cues.has("spend") || / do (i|we) pay /.test(q.words)) && !q.cues.has("invest")) ||
    (q.account === "card" && (q.cues.has("bill") || / paid /.test(q.words))),
  takes: ["bill", "periods"],
  answer(q, state) {
    const id = q.bill?.id ?? "card"
    const inMonth = (month: string) => occurrences(state.transactions, month).find((bill) => bill.recurring.id === id)
    const asked = q.periods[0] && monthIn(q.periods[0])
    const bill = inMonth(asked ?? THIS_MONTH)
    const after = inMonth(addMonths(THIS_MONTH, 1))
    const asksEnough = q.cues.has("afford")
    const isYesOrNo = /^ (did|have|has|is|am) /.test(q.words) && !asksEnough
    const checking = balanceOn(state.transactions, "checking")
    const enough = (amount: number) =>
      asksEnough && `Checking holds ${money(checking)}, ${checking < amount ? "too little" : "enough"} for it.`
    const wasPaid = ({ amount, due, paidBy }: Occurrence) => `${money(amount)} on ${dayName(paidBy?.date ?? due)}.`
    const says = () => {
      if (!bill) return "There is nothing to pay for that."
      const name = capital(billName(bill.recurring))
      if (q.cues.has("last") && !asked) {
        const before = [bill, inMonth(addMonths(THIS_MONTH, -1))].find((each) => each?.status === "paid")
        if (before) return `The last was ${wasPaid(before)}`
      }
      switch (bill.status) {
        case "paid":
          if (asked && asked !== THIS_MONTH) return `${name} was ${wasPaid(bill)}`
          if (isYesOrNo || !after)
            return sentences(`Yes, ${wasPaid(bill)}`, after && `The next is due on ${dayName(after.due)}.`)
          return sentences(
            `${named(after)} is next due on ${dayName(after.due)}.`,
            paysItself(after),
            enough(after.amount),
            `${monthName(THIS_MONTH)}'s is paid.`
          )
        case "overdue":
          return sentences(
            isYesOrNo && "No.",
            `${named(bill)} was due on ${dayName(bill.due)}.`,
            frozenFor(state, bill) ?? "It is overdue."
          )
        default:
          return sentences(
            isYesOrNo && "Not yet.",
            `${named(bill)} is due on ${dayName(bill.due)}, ${until(bill.due)}.`,
            paysItself(bill),
            enough(bill.amount)
          )
      }
    }
    return { text: says(), link: BILLS, next: ["What bills are coming up?", "When do I get paid?"] }
  },
}

/** "What subscriptions do I have?" */
export const subscriptions: Topic = {
  hears: (q) => q.cues.has("subscription") && q.bill === null && !q.periods.length,
  answer() {
    const found = recurring.filter((item) => item.kind === "subscription")
    const year = yearlyCost("subscription")
    return {
      text: `You have ${some(found.length, "subscription")}: ${found.map((item) => `${item.name}, ${money(item.amount)}`).join(", and ")}. Together that is ${money(cents(year / 12))} a month, or ${money(year)} a year.`,
      link: BILLS,
      next: ["How much are my bills a month?", "What bills are coming up?"],
    }
  },
}
