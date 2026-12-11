import { cents, sum } from "@/lib/finance/money"
import { costOf } from "@/lib/finance/spending"
import type { Transaction } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"

import { aYear, dayName, ever, within } from "../period"
import { mentions, payee } from "../question"
import { list, money, sentences, some } from "../say"
import type { Topic } from "../types"
import {
  aboutSpending,
  amongTransactions,
  isBought,
  isNarrow,
  isOut,
  linkFor,
  spendingOn,
  subject,
  theTransactions,
  transactions,
  whenOf,
  youSpent,
} from "./parts"
import { spent } from "./spending"

/* Finding transactions: how often, when, which ones, and what they say. */

/** "How often do I go to Lantern Coffee?" and "When did I last go to Juniper Market?" */
export const visits: Topic = {
  ...aboutSpending,
  hears: (q) =>
    q.cues.has("often") ||
    (isNarrow(q) &&
      (q.cues.has("last") ||
        / (average|usual|typical) (\w+ )?(trip|visit|meal|dinner|lunch) |(per|each|a) (trip|visit|meal) /.test(
          q.words
        ))),
  answer(q, state) {
    const when = q.periods[0] ?? (q.cues.has("last") ? ever(state) : aYear(state))
    const found = within(spendingOn(q, state), when)
    const times = found.filter(isOut)
    const [latest] = times
    if (!latest) return spent.answer({ ...q, periods: [when] }, state)
    const total = costOf(found)
    const been =
      q.merchants.length && !q.bill
        ? `${when.to < state.today ? "You went" : "You have been"} to ${list(q.merchants)}`
        : `${youSpent(state, when)} money${subject(state, q)}`
    const often = sentences(
      `${been} ${times.length === 1 ? "once" : `${times.length} times`} ${when.says}.`,
      `It came to ${money(total)}${times.length > 1 ? `, or ${money(cents(total / times.length))} a time` : ""}.`
    )
    const last = `The last time was ${dayName(state, latest.date)}: ${money(-latest.amount)} at ${payee(latest)}.`
    return {
      text: q.cues.has("last") ? last : often,
      figure: theTransactions(state, "The latest", found, 5),
      link: linkFor(q, state, when),
      next: ["Which shops do I spend the most at?", "Where does my money go?"],
    }
  },
}

/** "What did I buy on November 27?", "What was my last purchase?" and "Show me everything over $200 in November" */
export const listed: Topic = {
  ...aboutSpending,
  hears: (q) =>
    q.cues.has("list") || (q.cues.has("last") && / (thing|one|buy|spend|purchase|payment|transaction) /.test(q.words)),
  answer(q, state) {
    const [when = ever(state)] = q.periods
    const next = ["What were my biggest purchases this month?", "What is still pending?"]
    if (!q.periods.length && !q.bound && !isNarrow(q)) {
      const last = q.cues.has("last") && spendingOn(q, state).find(isBought)
      return {
        text: last
          ? `The last thing you bought was ${money(-last.amount)} at ${payee(last)}, on ${dayName(state, last.date)}.`
          : state.transactions.length
            ? "Here are your latest transactions."
            : "There are no transactions yet.",
        figure: theTransactions(state, "Latest transactions", state.transactions, q.count ?? 6),
        link: transactions(),
        next,
      }
    }
    const limit = q.amount ?? 0
    const found = within(spendingOn(q, state), when).filter(
      (t) => !q.bound || (isOut(t) && (q.bound === "over" ? -t.amount > limit : -t.amount < limit))
    )
    const bound = q.bound ? ` ${q.bound} ${money(limit)}` : ""
    return {
      text: found.length
        ? `${youSpent(state, when)} ${money(costOf(found))}${subject(state, q)} ${when.says}, in ${some(found.filter(isOut).length, "purchase")}${bound}.`
        : `There is nothing${bound}${subject(state, q)} ${when.says}.`,
      figure: found.length ? theTransactions(state, `Spent ${when.says}`, found, q.count ?? 8) : undefined,
      link: linkFor(q, state, when),
      next,
    }
  },
}

/** "What is still pending?" */
export const pending: Topic = {
  hears: (q) => q.cues.has("pending"),
  among: amongTransactions,
  answer(_, state) {
    const found = state.transactions.filter((t) => t.status === "pending")
    return {
      text: found.length
        ? `${some(found.length, "transaction is", "transactions are")} still pending, ${money(costOf(found))} in all.`
        : "Nothing is pending.",
      figure: found.length ? theTransactions(state, "Still pending", found) : undefined,
      link: transactions(found.length ? { status: "pending" } : {}),
      next: ["What did I spend yesterday?", "How much is left this month?"],
    }
  },
}

/** "What was that $264.50 charge?" */
export const charge: Topic = {
  hears: (q) => q.cues.has("charge") && q.amount !== null,
  answer(q, state) {
    const found = state.transactions.filter((t) => formatMoney(Math.abs(t.amount)) === formatMoney(q.amount ?? 0))
    const [t] = found
    return {
      text: t
        ? `That was ${payee(t)}, on ${dayName(state, t.date)}.`
        : `Nothing in your transactions came to ${money(q.amount ?? 0)}.`,
      figure: t ? theTransactions(state, "The charge", found) : undefined,
      link: transactions(t ? { q: Math.abs(t.amount).toFixed(2) } : {}),
      next: ["What is still pending?", "What were my biggest purchases this month?"],
    }
  },
}

/**
 * What finds some transactions, and no others, in the search of their page. That looks for words as
 * they are, and an answer for others like them, so "presents" becomes "present" to find them all.
 */
function searchFor(mention: string, found: Transaction[], all: Transaction[]) {
  const says = (t: Transaction) => [t.description, t.merchant, t.category, t.note].join(" ").toLowerCase()
  const words = mention.toLowerCase().split(" ")
  const starts = words.map((word) => {
    let start = word
    while (start.length > 4 && !found.every((t) => says(t).includes(start))) start = start.slice(0, -1)
    return start
  })
  const finds = all.filter((t) => starts.every((start) => says(t).includes(start)))
  return finds.length === found.length ? starts.join(" ") : undefined
}

/** "How much was my desk?" and "Does Hana owe me anything?": what some transactions, or the notes on them, say. */
export const mentioned: Topic = {
  // "My pension account" is not found among the accounts, whatever some note says about a pension.
  hears: (q) =>
    q.mention !== null && !(["account", "bill", "budget", "goal", "invest"] as const).some((cue) => q.cues.has(cue)),
  takes: ["mention", "periods"],
  answer(q, state) {
    const [when = ever(state)] = q.periods
    const all = within(state.transactions, when)
    const found = all.filter((t) => mentions(t, q.mention ?? ""))
    const [first] = found
    const out = sum(found.map((t) => Math.max(0, -t.amount)))
    const back = sum(found.map((t) => Math.max(0, t.amount)))
    const came = [out > 0 && `${money(out)} spent`, back > 0 && `${money(back)} ${out > 0 ? "back" : "in"}`].filter(
      (each) => each !== false
    )
    return {
      text: !first
        ? `Nothing ${when.says} mentions “${q.mention}”.`
        : found.length === 1
          ? `One transaction mentions “${q.mention}”: ${money(Math.abs(first.amount))} ${first.amount > 0 ? "from" : "at"} ${payee(first)}, on ${dayName(state, first.date)}.`
          : `${found.length} transactions mention “${q.mention}”: ${list(came)}.`,
      figure: first ? theTransactions(state, `“${q.mention}”`, found) : undefined,
      link: transactions({ q: first && searchFor(q.mention ?? "", found, all), ...whenOf(state, when) }),
      next: ["What were my biggest purchases this year?", "How much did I spend last month?"],
    }
  },
}
