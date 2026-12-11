import type { Spending } from "@/lib/categories"
import { addMonths, dayIn, dayOfMonth, daysBetween, firstDay, lastDay, monthOf } from "@/lib/finance/dates"
import { cents, sum } from "@/lib/finance/money"
import { leftToSpend } from "@/lib/finance/planning"
import { places as placesIn } from "@/lib/finance/reports"
import { costOf, lastMonth, monthBehind, thisMonth } from "@/lib/finance/spending"
import type { State, Transaction } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"
import { transactionsPath } from "@/lib/paths"

import {
  aMonth,
  aYear,
  dayName,
  monthIn,
  monthName,
  monthsIn,
  monthsTo,
  someMonths,
  within,
  type Period,
} from "../period"
import { payee } from "../question"
import { capital, list, lower, money, moneyAnd, sentences, some } from "../say"
import type { Question, Topic } from "../types"
import { twoTimes } from "./compare"
import {
  aboutSpending,
  byCategory,
  costIn,
  isBought,
  isNarrow,
  isOut,
  linkFor,
  monthsFigure,
  noWholeMonth,
  outOfSight,
  partlyInSight,
  spendingOn,
  subject,
  theCategories,
  theMonths,
  theTransactions,
  whatOf,
  whenOf,
  youSpent,
} from "./parts"

/* What was spent: how much, on what and where. */

/** Whether a month comes straight after another, so that "October and November" is one time. */
const isNext = (first: Period, second: Period) =>
  monthIn(first) !== null && monthIn(second) !== null && addMonths(monthOf(first.from), 1) === monthOf(second.from)

/** When a question is about, or two times when it names two apart. Without one it is this month, when there is something in it. */
function whenIn(state: State, q: Question, all: Transaction[]): Period | "two times" {
  const [first, other] = q.periods
  if (!first)
    return (q.merchants.length && !q.except) || !within(all, aMonth(state, thisMonth(state))).length ? aYear(state) : aMonth(state, thisMonth(state))
  if (!other || (other.from <= first.to && first.from <= other.to)) return first
  const isRun = q.periods.every((when, i) => i === 0 || isNext(q.periods[i - 1], when))
  return isRun ? someMonths(state, monthOf(first.from), monthOf(q.periods[q.periods.length - 1].from)) : "two times"
}

/** A month against the one before it, or this month against the last by the same day. */
function thanBefore(state: State, all: Transaction[], month: string, cost: number) {
  const before = addMonths(month, -1)
  const then = costIn(
    all,
    month === thisMonth(state) ? { from: firstDay(before), to: dayIn(before, dayOfMonth(state.today)) } : aMonth(state, before)
  )
  if (firstDay(before) < state.since || then <= 0) return null
  if (month === thisMonth(state)) return `By this day in ${monthName(state, before)} it was ${money(then)}.`
  return then === cost
    ? `the same as in ${monthName(state, before)}`
    : `${money(Math.abs(cost - then))} ${cost > then ? "more" : "less"} than in ${monthName(state, before)}`
}

/** A category's month against its budget. */
function thanBudget(state: State, category: Spending | undefined, month: string, cost: number) {
  const limit = category === undefined ? undefined : state.limits[category]
  if (limit === undefined) return null
  const left = cents(limit - cost)
  const against = `${money(Math.abs(left))} ${left < 0 ? "over" : "under"} its ${money(limit)} budget`
  return month !== thisMonth(state)
    ? against
    : left < 0
      ? `That is ${against}.`
      : `That leaves ${money(left)} of its ${money(limit)} budget.`
}

/** "How much did I spend on dining in November?" */
export const spent: Topic = {
  ...aboutSpending,
  hears: (q) =>
    q.cues.has("spend") ||
    q.categories.length > 0 ||
    q.merchants.length > 0 ||
    (q.periods.length > 0 && q.stranger === null && (q.cues.size === 0 || q.cues.has("status"))) ||
    // A name that is nowhere, such as "Netflix", on its own or with a time.
    (q.stranger !== null && (/ how much /.test(q.words) || q.words.trim().split(" ").length <= 1 + 2 * q.periods.length)),
  answer(q, state) {
    const all = spendingOn(q, state)
    const when = whenIn(state, q, all)
    if (when === "two times") return twoTimes(q, state)
    const unseen = outOfSight(state, when)
    if (unseen) return unseen

    const found = within(all, when)
    const total = costOf(found)
    const month = monthIn(when)
    const about = subject(state, q)
    const only =
      q.categories.length === 1 && !q.merchants.length && !q.accounts.length && !q.except ? q.categories[0] : undefined
    const next = only
      ? [`And in ${monthName(state, addMonths(month ?? lastMonth(state), -1))}?`, `What is left in my ${lower(only)} budget?`]
      : ["Where does my money go?", "What were my biggest purchases this year?"]
    // "Did I spend over $500?" wants a yes or a no.
    const verdict = q.bound && q.amount !== null && (total > q.amount === (q.bound === "over") ? "Yes." : "No.")

    if (!found.length) {
      return {
        text: sentences(verdict, `${youSpent(state, when)} nothing${about} ${when.says}.`, partlyInSight(state, when)),
        figure: all.length && isNarrow(q) ? theMonths(state, q, all, when) : undefined,
        link: linkFor(q, state),
        next,
      }
    }
    if (found.length === 1 && q.merchants.length) {
      return {
        text: sentences(verdict, `You spent ${money(total)}${about} on ${dayName(state, found[0].date)}.`),
        figure: theTransactions(state, capital(when.says), found),
        link: linkFor(q, state, when),
        next: ["What were my biggest purchases this year?", "How much did I spend last month?"],
      }
    }

    const count = found.filter(isOut).length
    const times = isNarrow(q) && count > 1 ? `, over ${some(count, q.bill && !q.except ? "payment" : "purchase")}` : ""
    const context = month
      ? [thanBefore(state, all, month, total), thanBudget(state, only, month, total)].filter((each) => each !== null)
      : []
    const wholeMonths = !month && when.from >= state.since && when.to < firstDay(thisMonth(state)) ? monthsIn(when).length : 0
    const { left } = leftToSpend(state)
    return {
      text: sentences(
        verdict,
        `${youSpent(state, when)} ${money(total)}${about} ${when.says}${times}.`,
        wholeMonths > 1 && `That is about ${money(cents(total / wholeMonths))} a month.`,
        month === thisMonth(state) ? sentences(...context) : context.length > 0 && `That is ${list(context)}.`,
        month === thisMonth(state) && !isNarrow(q) && left > 0 && `You have ${money(left)} left to spend.`,
        partlyInSight(state, when)
      ),
      figure:
        daysBetween(when.from, when.to) < 7
          ? theTransactions(state, `Spent ${when.says}`, found)
          : isNarrow(q)
            ? theMonths(state, q, all, when)
            : theCategories(`Spent ${when.says}`, found, whenOf(state, when)),
      link: linkFor(q, state, when),
      next,
    }
  },
}

/** "How much do I spend on groceries a month?" */
export const usual: Topic = {
  ...aboutSpending,
  hears: (q) =>
    q.cues.has("usual") ||
    (q.cues.has("rate") && (q.cues.has("spend") || isNarrow(q))) ||
    (!q.periods.length && / do (i|we) spend /.test(q.words)),
  answer(q, state) {
    const all = spendingOn(q, state)
    const [when] = q.periods
    const given = when ? monthsIn(when).filter((month) => firstDay(month) >= state.since && month <= lastMonth(state)) : []
    const months = given.length ? given : monthsTo(state, lastMonth(state), 6)
    if (!months.length) return noWholeMonth(state)
    const going =
      given.length === 1
        ? ` ${when.says}`
        : `, going by ${given.length ? `the ${given.length} whole months ${when.says}` : months.length === 1 ? monthName(state, months[0]) : `the last ${months.length} months`}`
    const costs = months.map((month) => ({ month, cost: costIn(all, aMonth(state, month)) })).sort((a, b) => b.cost - a.cost)
    const total = sum(costs.map(({ cost }) => cost))
    const [most, least] = [costs[0], costs[costs.length - 1]]
    const days = daysBetween(firstDay(months[0]), lastDay(months[months.length - 1])) + 1
    const [unit, average] = / (day|daily) /.test(q.words)
      ? ["day", total / days]
      : / (week|weekly) /.test(q.words)
        ? ["week", (total / days) * 7]
        : ["month", total / months.length]
    return {
      text: total
        ? sentences(
            `You ${given.length === 1 ? "spent" : "spend"} about ${money(cents(average))} a ${unit}${subject(state, q)}${going}.`,
            unit === "month" &&
              most.cost > least.cost &&
              `The most was ${money(most.cost)}, in ${monthName(state, most.month)}, and the least ${money(least.cost)}, in ${monthName(state, least.month)}.`
          )
        : `You have spent nothing${subject(state, q)} in that time.`,
      figure: total ? monthsFigure(state, q, all, months) : undefined,
      link: linkFor(q, state, { from: firstDay(months[0]), to: lastDay(months[months.length - 1]) }),
      next: ["Am I spending more than usual?", "What were my biggest purchases this year?"],
    }
  },
}

/** "Where does my money go?" and "What can I cut?" */
export const where: Topic = {
  ...aboutSpending,
  hears: (q) =>
    !q.categories.length &&
    !q.merchants.length &&
    (q.cues.has("biggest")
      ? / (expense|expenses|cost|costs|category) /.test(q.words)
      : q.cues.has("where") || q.cues.has("trim") || (q.cues.has("most") && q.cues.has("spend"))),
  answer(q, state) {
    const when = q.periods[0] ?? aMonth(state, monthBehind(state))
    const found = within(spendingOn(q, state), when)
    const [first, ...rest] = byCategory(found)
    if (!first) return spent.answer({ ...q, periods: [when] }, state)
    const total = costOf(found)
    const after = rest.slice(0, 2).map(({ name, cost }) => `${lower(name)}, at ${money(cost)}`)
    return {
      text: sentences(
        `Of the ${money(total)} ${youSpent(state, when).replace("You", "you")} ${when.says}, ${moneyAnd(first.cost, first.cost / total)} went on ${lower(first.name)}.`,
        after.length > 0 && `Then came ${after.join(", and ")}.`
      ),
      figure: theCategories(`Spent ${when.says}`, found, { ...whatOf(q), ...whenOf(state, when) }),
      link: linkFor(q, state, when),
      next: ["Which shops do I spend the most at?", "Am I over budget?"],
    }
  },
}

/** "Which shops do I spend the most at?" */
export const places: Topic = {
  ...aboutSpending,
  hears: (q) =>
    (q.cues.has("most") || q.cues.has("where")) &&
    !q.cues.has("biggest") &&
    (q.cues.has("place") || q.categories.length > 0),
  answer(q, state) {
    const when = q.periods[0] ?? aYear(state)
    const ranked = placesIn(spendingOn(q, state), when).slice(0, q.count ?? 5)
    const [first, ...rest] = ranked
    if (!first) return spent.answer({ ...q, periods: [when] }, state)
    return {
      text: sentences(
        `Bills aside, ${youSpent(state, when).replace("You", "you")} the most at ${first.name} ${when.says}: ${money(first.amount)}, over ${some(first.count, "visit")}.`,
        rest.length > 0 && `After it came ${list(rest.slice(0, 2).map(({ name }) => name))}.`
      ),
      figure: {
        kind: "rows",
        title: `Where you spent the most ${when.says}`,
        rows: ranked.map(({ name, amount, count, category }) => ({
          label: name,
          note: some(count, "visit"),
          values: [formatMoney(amount)],
          bar: amount / first.amount,
          category,
          href: transactionsPath({ ...whatOf(q), name, ...whenOf(state, when) }),
        })),
      },
      link: linkFor(q, state, when),
      next: [`How often do I go to ${first.name}?`, "What were my biggest purchases this year?"],
    }
  },
}

/** "What was my biggest purchase this year?" */
export const biggest: Topic = {
  ...aboutSpending,
  hears: (q) => q.cues.has("biggest") || q.cues.has("most"),
  answer(q, state) {
    const when = q.periods[0] ?? aYear(state)
    const size = / (smallest|cheapest) /.test(q.words) ? "smallest" : "biggest"
    const found = within(spendingOn(q, state), when)
      .filter(isBought)
      .sort((a, b) => (size === "biggest" ? a.amount - b.amount : b.amount - a.amount))
    const [first, ...rest] = found
    if (!first) return spent.answer({ ...q, periods: [when] }, state)
    return {
      text: sentences(
        `Your ${size} purchase${subject(state, { ...q, merchants: [] })} ${when.says} was ${money(-first.amount)} at ${payee(first)}, on ${dayName(state, first.date)}.`,
        rest.length > 0 && `After it came ${list(rest.slice(0, 2).map((t) => `${money(-t.amount)} at ${payee(t)}`))}.`
      ),
      figure: theTransactions(state, `${capital(size)} purchases ${when.says}`, found, q.count ?? 5),
      link: linkFor(q, state, when),
      next: ["Where does my money go?", "Which shops do I spend the most at?"],
    }
  },
}
