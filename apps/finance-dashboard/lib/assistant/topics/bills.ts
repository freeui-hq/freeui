import { frozenCard } from "@/lib/finance/attention"
import { accountsOf } from "@/lib/finance/balances"
import { cardPaidBy, isOwed, late, nextPay, occurrences, running, upcomingBills, yearlyCost } from "@/lib/finance/bills"
import { addDays, addMonths, daysBetween, monthOf } from "@/lib/finance/dates"
import { cents, sum } from "@/lib/finance/money"
import { thisMonth } from "@/lib/finance/spending"
import type { Occurrence, State } from "@/lib/finance/types"
import { formatDate, formatMoney, until } from "@/lib/format"
import { billsPath } from "@/lib/paths"

import { aDay, aMonth, dayName, monthIn, monthName, monthsIn, type Period } from "../period"
import { capital, money, sentences, some } from "../say"
import type { Answer, Row, Topic } from "../types"
import { accountCalled, billName, inChecking, isAbout } from "./parts"

/* What goes out by itself. */

export const BILLS = { label: "Bills", href: "/bills" }
/** The bills page, in the month of a time or on the day of a bill. */
const during = (when?: Period) => (when ? { ...BILLS, href: `${BILLS.href}?month=${monthOf(when.from)}` } : BILLS)
const on = (bill?: Occurrence) => (bill ? { ...BILLS, href: billsPath(bill.due) } : BILLS)

/** "Harbor Fiber, $65.00," but a card's payment is only its name until there is something to pay. */
const named = ({ recurring: item, amount }: Occurrence) =>
  amount ? `${capital(billName(item))}, ${money(amount)},` : capital(billName(item))

const overdue = ({ today }: State, bill: Occurrence) =>
  `${named(bill)} is ${some(daysBetween(bill.due, today), "day")} overdue.`

const paysItself = (state: State, { recurring: item }: Occurrence) =>
  item.autopay ? `It pays itself from ${accountCalled(state, item.account)}.` : "You pay this one yourself."

/** Why a payment was not taken, when a frozen card is why. */
function frozenFor(state: State, bill: Occurrence) {
  const card = frozenCard(state, bill)
  return card && `Your ${card.kind} card is frozen, so it could not be taken.`
}

const row = ({ recurring: item, due, amount, status, paidBy }: Occurrence): Row => ({
  label: item.name,
  note: {
    paid: `Paid ${formatDate(paidBy?.date ?? due)}`,
    overdue: `Overdue since ${formatDate(due)}`,
    expected: `Expected ${formatDate(due)}`,
    scheduled: `${formatDate(due)}, pays itself`,
    due: formatDate(due),
  }[status],
  values: [amount ? formatMoney(amount) : "All it owes"],
  category: item.category,
  alert: status === "overdue",
})

const total = (found: Occurrence[]) => sum(found.map((bill) => bill.amount))

/** Everything that goes out in a period: bills, subscriptions and the card's payment. */
const billsIn = (when: Period, state: State) =>
  monthsIn(when)
    .flatMap((month) => occurrences(state, month))
    .filter(({ recurring: item, due }) => isOwed(state, item) && due >= when.from && due <= when.to)

const amongRecurring = (kind: "bill" | "subscription"): Topic["among"] => ({
  what: `${kind}s`,
  names: (state) => running(state).filter((item) => item.kind === kind).map((item) => item.name),
})

/** "What bills are coming up?", "Is anything overdue?" and "How much are my bills a month?" */
export const bills: Topic = {
  hears: (q) =>
    q.cues.has("overdue") ||
    (q.cues.has("bill") &&
      q.bill === null &&
      (!q.cues.has("spend") || q.cues.has("biggest") || / fixed costs /.test(q.words)) &&
      q.categories.every((category) => /^bills?$/i.test(category))),
  takes: ["periods", "stranger"],
  among: amongRecurring("bill"),
  answer(q, state) {
    if (q.cues.has("overdue")) return whatIsLate(state)
    if ((q.cues.has("rate") || q.cues.has("biggest") || / fixed costs /.test(q.words)) && !q.periods.length)
      return cost(state)
    const when = q.periods[0] && comingOrGone(state, q.periods[0], q.words)
    if (when && when.to < state.today) return paid(when, state)
    if (/ (have|did) (i|we) (already )?(paid|pay) /.test(q.words)) return paid(when ?? aMonth(state, thisMonth(state)), state)

    const payDate = !when && q.cues.has("pay") ? nextPay(state)?.due : null
    const found = when
      ? billsIn(when, state).filter((bill) => bill.status !== "paid")
      : upcomingBills(state).filter((bill) => !payDate || bill.due < payDate)
    const by = payDate
      ? `before you are paid on ${dayName(state, payDate)}`
      : when
        ? when.says.replace("so far ", "")
        : "in the next 30 days"
    const next = ["When do I get paid?", "How much are my bills a month?"]
    if (!found.length) return { text: `You have nothing to pay ${by}.`, link: during(when), next }

    const coming = found.find((bill) => bill.status !== "overdue")
    const toCards = total(found.filter(({ recurring: item }) => cardPaidBy(state, item)))
    const checking = inChecking(state, found)
    const part = !checking?.takes
      ? null
      : checking.takes < total(found)
        ? `${money(checking.takes)} of that comes`
        : found.length > 1
          ? "All of that comes"
          : "It comes"
    return {
      text: sentences(
        found.length === 1
          ? `You have one payment to make ${by}: ${named(found[0]).replace(/,$/, "")}.`
          : `You have ${found.length} payments to make ${by}, ${money(total(found))} in all${toCards > 0 ? `, ${money(toCards)} of it to pay off your card` : ""}.`,
        ...found.filter((bill) => bill.status === "overdue").map((bill) => overdue(state, bill)),
        found.length > 1 &&
          coming &&
          `${coming === found[0] ? "The first" : "The next"} is ${named(coming)} on ${dayName(state, coming.due)}.`,
        !when &&
          checking &&
          part &&
          sentences(
            `${part} out of checking, which holds ${money(checking.holds)}:`,
            checking.leaves < 0
              ? `${money(-checking.leaves)} too little.`
              : `enough, with ${money(checking.leaves)} to spare.`
          )
      ),
      figure: { kind: "rows", title: "To pay", rows: found.map(row) },
      link: during(when),
      next,
    }
  },
}

/** "Bills in January" are the next January's when that is near, and "due on Friday" is next Friday. */
function comingOrGone(state: State, when: Period, words: string): Period {
  if (/ (did|paid|last|was|were) /.test(words) || when.to >= state.today) return when
  const isWeekday = when.from === when.to && / (sun|mon|tues|wednes|thurs|fri|satur)day /.test(words)
  if (isWeekday) return aDay(state, addDays(when.from, 7))
  const month = monthIn(when)
  const ahead = month && addMonths(month, 12)
  return ahead && ahead <= addMonths(thisMonth(state), 3) ? aMonth(state, ahead) : when
}

function cost(state: State): Answer {
  const all = running(state).filter((item) => item.kind === "bill").sort((a, b) => b.amount - a.amount)
  const next = ["What bills are coming up?", "What subscriptions do I have?"]
  const [biggest] = all
  if (!biggest) return { text: "No bills are down to come every month.", link: BILLS, next }
  const [year, subscriptions] = [yearlyCost(state, "bill"), yearlyCost(state, "subscription")]
  return {
    text: sentences(
      `Your bills come to ${money(year / 12)} a month, or ${money(year)} a year${subscriptions > 0 ? `, and with subscriptions to ${money(cents(year + subscriptions))}` : ""}.`,
      `The biggest is ${billName(biggest)}, at ${money(biggest.amount)}.`
    ),
    figure: {
      kind: "rows",
      title: "Bills, a month",
      rows: all.map(({ name, amount, category }) => ({ label: name, values: [formatMoney(amount)], category })),
    },
    link: BILLS,
    next,
  }
}

function whatIsLate(state: State): Answer {
  const found = late(state)
  const coming = upcomingBills(state).find((bill) => bill.status !== "overdue")
  return {
    text: found.length
      ? sentences("Yes.", ...found.map((bill) => overdue(state, bill)), frozenFor(state, found[0]))
      : sentences("Nothing is overdue.", coming && `Next is ${named(coming)} on ${dayName(state, coming.due)}.`),
    figure: found.length ? { kind: "rows", title: "Overdue", rows: found.map(row) } : undefined,
    link: BILLS,
    next: ["What bills are coming up?", "Is my debit card frozen?"],
  }
}

function paid(when: Period, state: State): Answer {
  const found = billsIn(when, state).filter(
    (bill) => bill.status === "paid" && !cardPaidBy(state, bill.recurring)
  )
  return {
    text: found.length
      ? `You paid ${some(found.length, "bill")} ${when.says}, ${money(total(found))} in all.`
      : `You paid no bills ${when.says}.`,
    figure: found.length ? { kind: "rows", title: `Paid ${when.says}`, rows: found.slice(0, 9).map(row) } : undefined,
    link: during(when),
    next: ["What bills are coming up?", "How much are my bills a month?"],
  }
}

/** "When is my rent due?", "Have I paid the gym?" and "Do I have enough for the internet?" */
export const oneBill: Topic = {
  hears: (q) =>
    (q.bill !== null &&
      (!q.cues.has("spend") || / do (i|we) pay /.test(q.words)) &&
      // "Has the power bill gone up?" is about what it was before.
      !(["invest", "trend", "change"] as const).some((cue) => q.cues.has(cue))) ||
    (isAbout(q, "credit") && (q.cues.has("bill") || / paid /.test(q.words))),
  takes: ["bill", "periods", "stranger"],
  among: amongRecurring("bill"),
  answer(q, state) {
    const card = q.accounts.find(({ kind }) => kind === "credit") ?? accountsOf(state, "credit")[0]
    const item = q.bill ?? running(state).find((each) => card && cardPaidBy(state, each) === card)
    const inMonth = (month: string) => occurrences(state, month).find((bill) => bill.recurring === item)
    const asked = q.periods[0] && monthIn(q.periods[0])
    const asksEnough = q.cues.has("afford")
    const isYesOrNo = /^ (did|have|has|is|am) /.test(q.words) && !asksEnough
    // One can be late since an earlier month, and one that was added after its day first comes in the next.
    const [before, now, after] = [-1, 0, 1].map((away) => inMonth(addMonths(thisMonth(state), away)))
    const overdue = late(state).find((bill) => bill.recurring === item)
    const bill = asked ? inMonth(asked) : isYesOrNo && now?.status === "paid" ? now : (overdue ?? now ?? after)
    const checking = inChecking(state)
    const enough = (amount: number) =>
      asksEnough &&
      checking &&
      `Checking holds ${money(checking.holds)}, ${checking.holds < amount ? "too little" : "enough"} for it.`
    const wasPaid = ({ amount, due, paidBy }: Occurrence) => `${money(amount)} on ${dayName(state, paidBy?.date ?? due)}.`
    const says = () => {
      if (!bill) return "There is nothing to pay for that."
      const name = capital(billName(bill.recurring))
      const last = [now, before].find((each) => each?.status === "paid")
      if (q.cues.has("last") && !asked && last) return `The last was ${wasPaid(last)}`
      switch (bill.status) {
        case "paid":
          if (asked && asked !== thisMonth(state)) return `${name} was ${wasPaid(bill)}`
          if (isYesOrNo || !after)
            return sentences(
              `Yes, ${wasPaid(bill)}`,
              overdue
                ? `What was due on ${dayName(state, overdue.due)} is overdue.`
                : after && `The next is due on ${dayName(state, after.due)}.`
            )
          return sentences(
            `${named(after)} is next due on ${dayName(state, after.due)}.`,
            paysItself(state, after),
            after.amount > 0 && enough(after.amount),
            `${monthName(state, thisMonth(state))}'s is paid.`
          )
        case "overdue":
          return sentences(
            isYesOrNo && "No.",
            `${named(bill)} was due on ${dayName(state, bill.due)}.`,
            frozenFor(state, bill) ?? "It is overdue."
          )
        default:
          return sentences(
            isYesOrNo && "Not yet.",
            `${named(bill)} is due on ${dayName(state, bill.due)}, ${until(bill.due, state.today)}.`,
            paysItself(state, bill),
            bill.amount > 0 && enough(bill.amount)
          )
      }
    }
    return { text: says(), link: on(bill), next: ["What bills are coming up?", "When do I get paid?"] }
  },
}

/** "What subscriptions do I have?" */
export const subscriptions: Topic = {
  hears: (q) => q.cues.has("subscription") && q.bill === null && !q.periods.length,
  among: amongRecurring("subscription"),
  answer(_, state) {
    const found = running(state).filter((item) => item.kind === "subscription")
    const year = yearlyCost(state, "subscription")
    const next = ["How much are my bills a month?", "What bills are coming up?"]
    if (!found.length) return { text: "You have no subscriptions.", link: BILLS, next }
    return {
      text: `You have ${some(found.length, "subscription")}: ${found.map((item) => `${item.name}, ${money(item.amount)}`).join(", and ")}. Together that is ${money(cents(year / 12))} a month, or ${money(year)} a year.`,
      link: BILLS,
      next,
    }
  },
}
