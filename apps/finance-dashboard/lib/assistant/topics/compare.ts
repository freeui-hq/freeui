import { addDays, addMonths, dayIn, dayOfMonth, daysBetween, firstDay, lastDay, monthOf } from "@/lib/finance/dates"
import { cents, sum } from "@/lib/finance/money"
import { costOf, inAndOut, isSpending, lastMonth, monthBehind, thisMonth } from "@/lib/finance/spending"
import type { State, Transaction } from "@/lib/finance/types"
import { formatDate, formatMoney, formatSigned } from "@/lib/format"

import { aMonth, monthIn, monthName, monthsTo, within, type Period } from "../period"
import { payee, read } from "../question"
import { capital, lower, money, moneyAnd, sentences, some } from "../say"
import type { Answer, Figure, Question, Topic } from "../types"
import {
  aboutSpending,
  costIn,
  heading,
  isNarrow,
  linkFor,
  monthsFigure,
  noWholeMonth,
  outOfSight,
  partlyInSight,
  REPORTS,
  spendingOn,
  subject,
  theMonths,
  transactions,
  youSpent,
} from "./parts"

/* One time against another, one thing against another, and the course of things. */

/** "Dining last month and groceries this month": two things, each at a time of its own. */
export const both: Topic = {
  ...aboutSpending,
  hears: (q, state) =>
    [...q.cues].every((cue) => cue === "spend" || cue === "compare" || cue === "more" || cue === "list") &&
    halvesOf(q, state).length > 0,
  answer(q, state) {
    const halves = halvesOf(q, state).map((half) => {
      const [when] = half.periods
      const found = within(spendingOn(half, state), when)
      return { half, when, found, cost: costOf(found) }
    })
    const unseen = halves.map(({ when }) => outOfSight(state, when)).find((each) => each !== null)
    if (unseen) return unseen
    const [first, second] = halves.map(
      ({ half, when, cost }) => `${youSpent(state, when)} ${money(cost)}${subject(state, half)} ${when.says}`
    )
    const most = Math.max(...halves.map(({ cost }) => cost))
    return {
      text: sentences(
        `${first}, and ${second.replace("You", "you")}.`,
        ...new Set(halves.map(({ when }) => partlyInSight(state, when)))
      ),
      figure: {
        kind: "rows",
        title: "What you spent",
        rows: halves.map(({ half, when, found, cost }) => ({
          label: heading(state, half),
          note: capital(when.says),
          values: [formatMoney(cost)],
          bar: most > 0 ? cost / most : 0,
          category: found[0]?.category,
          href: linkFor(half, state, when).href,
        })),
      },
      link: transactions(),
      next: ["Where does my money go?", "Am I over budget?"],
    }
  },
}

/** The halves of a question that names two things, each at a time of its own. None of one that does not. */
function halvesOf(q: Question, state: State) {
  if (q.periods.length !== 2 || q.categories.length + q.merchants.length < 2) return []
  for (const { index, 0: word } of q.words.matchAll(/ (?:and|or|plus|vs|versus|against|with|than|to)(?= )/g)) {
    const halves = [q.words.slice(0, index), q.words.slice(index + word.length)].map((half) => read(half, state))
    if (halves.every((half) => half.periods.length === 1 && isNarrow(half))) return halves
  }
  return []
}

/** "Did I spend more in November than in October?", "Why was October so expensive?" and "Groceries or eating out?" */
export const against: Topic = {
  ...aboutSpending,
  hears: (q) =>
    // "More than $500" is an amount to pass, not a time to compare with.
    (q.bound === null && !q.cues.has("trim") && (q.cues.has("compare") || q.cues.has("more")) && hasTwo(q)) ||
    (isPair(q) && / or /.test(q.words)) ||
    (q.cues.has("usual") && /^ (is|are|am|was|were) /.test(q.words)) ||
    q.cues.has("why") ||
    (q.cues.has("change") && (q.cues.has("spend") || isNarrow(q) || / (category|categories) /.test(q.words))),
  answer(q, state) {
    if (isPair(q) && q.periods.length < 2) return twoThings(q, state)
    return q.cues.has("usual") ? thanUsual(q, state) : twoTimes(q, state)
  },
}

/** Whether a question names something to compare, or is about spending as a whole. */
const hasTwo = (q: Question) =>
  q.cues.has("spend") || isNarrow(q) || q.periods.length > 0 || / (months?|usual|changed|went) /.test(q.words)
const isPair = (q: Question) => q.categories.length + q.merchants.length === 2

/** "Is my spending going up?" and "What was my most expensive month?" */
export const trend: Topic = {
  ...aboutSpending,
  hears: (q) =>
    q.cues.has("trend") ||
    ((q.cues.has("most") || q.cues.has("biggest")) && / in (a|one|any) (single )?month /.test(q.words)),
  answer(q, state) {
    const all = spendingOn(q, state)
    const months = monthsTo(state, lastMonth(state), 12).map((month) => ({ month, cost: costIn(all, aMonth(state, month)) }))
    if (months.length < 2) return thanUsual(q, state)
    const ranked = [...months].sort((a, b) => b.cost - a.cost)
    const [most, least] = [ranked[0], ranked[ranked.length - 1]]
    const average = (some: typeof months) => cents(sum(some.map(({ cost }) => cost)) / Math.max(1, some.length))
    const [lately, before] = [average(months.slice(-3)), average(months.slice(-6, -3))]
    const ends =
      most.cost === least.cost
        ? `You spent ${money(most.cost)}${subject(state, q)} in each of the last ${months.length} months.`
        : `You spent the most${subject(state, q)} in ${monthName(state, most.month)}, ${money(most.cost)}, and the least in ${monthName(state, least.month)}, ${money(least.cost)}.`
    const than = lately === before ? "as they did" : `${lately < before ? "down" : "up"} from ${money(before)}`
    const course =
      months.length >= 6 && `The last three months came to ${money(lately)} each on average, ${than} in the three before.`
    return {
      text: / month /.test(q.words) ? sentences(ends, course) : sentences(course, ends),
      figure: monthsFigure(state, q, all, monthsTo(state, lastMonth(state), 12), [most.month]),
      link: { ...REPORTS, href: `${REPORTS.href}?period=12` },
      next: ["Why was last month so expensive?", "How much do I usually spend in a month?"],
    }
  },
}

/** "How much of my spending is groceries?" and "What percentage of my pay goes on rent?" */
export const share: Topic = {
  ...aboutSpending,
  hears: (q) =>
    q.cues.has("share") && isNarrow(q) && !(["invest", "budget", "left"] as const).some((cue) => q.cues.has(cue)),
  answer(q, state) {
    const when = q.periods[0] ?? aMonth(state, monthBehind(state))
    const unseen = outOfSight(state, when)
    if (unseen) return unseen
    const all = spendingOn(q, state)
    const cost = costIn(all, when)
    const [did, whole] =
      q.cues.has("pay") || q.words.includes(" pay ")
        ? [
            "earned",
            inAndOut(within(state.transactions, when)).income,
          ]
        : ["spent", costIn(state.transactions.filter(isSpending), when)]
    return {
      text:
        whole > 0
          ? `Of the ${money(whole)} you ${did} ${when.says}, ${moneyAnd(cost, cost / whole)} went${subject(state, q).replace(/^ at /, " to ")}.`
          : `You ${did} nothing ${when.says}.`,
      figure: theMonths(state, q, all, when),
      link: linkFor(q, state, when),
      next: ["Where does my money go?", "How much did I save last month?"],
    }
  },
}

function twoThings(q: Question, state: State): Answer {
  const when = q.periods[0] ?? aMonth(state, monthBehind(state))
  const unseen = outOfSight(state, when)
  if (unseen) return unseen
  const all = within(spendingOn({ ...q, categories: [], merchants: [], apart: false }, state), when)
  const [first, second] = [
    ...q.categories.map((name) => ({
      name,
      on: `on ${lower(name)}`,
      cost: costOf(all.filter((t) => t.category === name)),
    })),
    ...q.merchants.map((name) => ({ name, on: `at ${name}`, cost: costOf(all.filter((t) => payee(t) === name)) })),
  ].sort((a, b) => b.cost - a.cost)
  return {
    text:
      first.cost > second.cost
        ? `${youSpent(state, when)} more ${first.on} ${when.says}: ${money(first.cost)}, against ${money(second.cost)} ${second.on}.`
        : `${youSpent(state, when)} as much ${first.on} as ${second.on} ${when.says}: ${money(first.cost)}.`,
    figure: {
      kind: "rows",
      title: `Spent ${when.says}`,
      rows: [first, second].map(({ name, cost }) => ({
        label: name,
        values: [formatMoney(cost)],
        bar: first.cost > 0 ? cost / first.cost : 0,
      })),
    },
    link: linkFor(q, state, when),
    next: ["Where does my money go?", "Am I over budget?"],
  }
}

/** A month against an average one, or as much of one when it is not over. */
function thanUsual(q: Question, state: State): Answer {
  const month = (q.periods[0] && monthIn(q.periods[0])) ?? thisMonth(state)
  const now = month === thisMonth(state)
  const all = spendingOn(q, state)
  const cost = costIn(all, aMonth(state, month))
  const before = monthsTo(state, addMonths(month, -1), 6).map((each) =>
    costIn(all, { from: firstDay(each), to: now ? dayIn(each, dayOfMonth(state.today)) : lastDay(each) })
  )
  if (!before.length) return noWholeMonth(state)
  const usual = cents(sum(before) / before.length)
  const verdict =
    Math.abs(cost - usual) < usual * 0.03
      ? "About the same as usual"
      : cost > usual
        ? "More than usual"
        : "Less than usual"
  return {
    text: `${verdict}: ${money(cost)}${subject(state, q)} ${aMonth(state, month).says}, against ${money(usual)} ${now ? "by this day " : ""}in an average month.`,
    figure: theMonths(state, q, all, aMonth(state, month)),
    link: linkFor(q, state, aMonth(state, month)),
    next: ["What were my biggest purchases this month?", "How much is left this month?"],
  }
}

/** The time before one, as long as it. This month, which is not over, is held against as much of the other. */
function timeBefore(state: State, later: Period, given: Period | undefined): Period {
  const month = monthIn(later)
  const days = daysBetween(later.from, later.to) + 1
  const before =
    given ??
    (month
      ? aMonth(state, addMonths(month, -1))
      : { from: addDays(later.from, -days), to: addDays(later.from, -1), says: `in the ${some(days, "day")} before` })
  const other = monthIn(before)
  if (month !== thisMonth(state) || !other) return before
  return { from: before.from, to: dayIn(other, dayOfMonth(state.today)), says: `by this day in ${monthName(state, other)}` }
}

export function twoTimes(q: Question, state: State): Answer {
  const isSince = ({ says }: Period) => says.startsWith("since ")
  // "The week before" is before the time that is said ahead of it.
  const isBefore = / before( that| last)? $/.test(q.words)
  const said = isBefore ? q.periods.slice(0, 1) : q.periods
  const times = said.map((when) => (isSince(when) ? aMonth(state, monthOf(when.from)) : when))
  // "More than in October" and "since October" hold this month against it.
  const isThan =
    !isBefore &&
    (q.periods.some(isSince) || (q.cues.has("compare") && / (than|to|with|versus|vs|against) /.test(q.words)))
  if (times.length === 1 && isThan && monthIn(times[0]) !== thisMonth(state)) times.push(aMonth(state, thisMonth(state)))
  const [first, second] = times.sort((a, b) => a.from.localeCompare(b.from))
  // With no time given, "why" and "what changed" look back on the last whole month.
  const later = second ?? first ?? aMonth(state, q.cues.has("why") || q.cues.has("change") ? lastMonth(state) : thisMonth(state))
  const earlier = timeBefore(state, later, second && first)
  const unseen = outOfSight(state, earlier)
  if (unseen) return unseen

  const all = spendingOn(q, state)
  const [cost, then] = [costIn(all, later), costIn(all, earlier)]
  const change = cents(cost - then)
  const isSame = Math.abs(change) < then * 0.01
  const how = isSame ? ["much the same", "as"] : [`${money(Math.abs(change))} ${change > 0 ? "more" : "less"}`, "than"]
  const month = monthIn(later)
  return {
    text: sentences(
      `${youSpent(state, later)} ${how[0]}${subject(state, q)} ${later.says} ${how[1]} ${earlier.says}: ${money(cost)} against ${money(then)}.`,
      !isNarrow(q) && riseAndFall(changes(all, earlier, later)),
      partlyInSight(state, earlier)
    ),
    figure: isNarrow(q) ? theMonths(state, q, all, later) : theChanges(state, all, earlier, later),
    link: linkFor(q, state, { from: earlier.from, to: later.to }),
    next: [
      "Is my spending going up?",
      `What were my biggest purchases ${month && month !== thisMonth(state) ? later.says : "this month"}?`,
    ],
  }
}

/** What each category cost at two times, the biggest rise first. */
const changes = (all: Transaction[], earlier: Period, later: Period) =>
  [...new Set(all.map((t) => t.category))]
    .map((name) => {
      const some = all.filter((t) => t.category === name)
      const [before, after] = [costIn(some, earlier), costIn(some, later)]
      return { name, before, after, change: cents(after - before) }
    })
    .filter(({ change }) => change !== 0)
    .sort((a, b) => b.change - a.change)

function riseAndFall(all: ReturnType<typeof changes>) {
  const [rise, fall] = [all[0], all[all.length - 1]]
  const said = [
    rise?.change > 0 && `the biggest rise was in ${lower(rise.name)}, ${money(rise.change)}`,
    fall?.change < 0 && `the biggest fall in ${lower(fall.name)}, ${money(-fall.change)}`,
  ].filter((each) => each !== false)
  return said.length > 0 && `${capital(said.join(", and "))}.`
}

function theChanges(state: State, all: Transaction[], earlier: Period, later: Period): Figure {
  const head = ({ from, to, says }: Period) => {
    const month = monthOf(from)
    if (from !== firstDay(month) || month !== monthOf(to)) return capital(says)
    return to === lastDay(month) && month !== thisMonth(state)
      ? monthName(state, month)
      : `To ${formatDate(to < state.today ? to : state.today)}`
  }
  return {
    kind: "rows",
    title: "What changed",
    heads: [head(earlier), head(later), "Change"],
    rows: changes(all, earlier, later)
      .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
      .slice(0, 6)
      .map(({ name, before, after, change }) => ({
        label: name,
        values: [formatMoney(before), formatMoney(after), formatSigned(change)],
        category: name,
      })),
  }
}
