import { lastPay } from "@/lib/finance/bills"
import { addDays, addMonths, dayIn, firstDay, lastDay, monthOf, sameDay, weekdayOf } from "@/lib/finance/dates"
import { lastMonth, thisMonth } from "@/lib/finance/spending"
import type { State, Transaction } from "@/lib/finance/types"
import { formatDate } from "@/lib/format"

/** Some days, the first and the last included, and how a sentence says when that was: "in November". */
export type Period = { from: string; to: string; says: string }

const thisYear = ({ today }: State) => today.slice(0, 4)
/** The Sunday that began this week. */
const sunday = ({ today }: State) => addDays(today, -weekdayOf(today))

/** "November", or "December 2025" when that was in another year. */
export const monthName = (state: State, month: string) =>
  formatDate(month, month.startsWith(thisYear(state)) ? "month" : "monthYear")

/** "Saturday, December 5", or "Dec 12, 2025" when that was last year. */
export const dayName = (state: State, date: string) =>
  formatDate(date, date < `${thisYear(state)}-01-01` ? "full" : "long")

export const aMonth = (state: State, month: string): Period => ({
  from: firstDay(month),
  to: lastDay(month),
  says: month === thisMonth(state) ? "so far this month" : `in ${monthName(state, month)}`,
})

export const someMonths = (state: State, first: string, last: string): Period => ({
  from: firstDay(first),
  to: lastDay(last),
  says:
    addMonths(first, 1) === last
      ? `in ${monthName(state, first)} and ${monthName(state, last)}`
      : `from ${monthName(state, first)} to ${monthName(state, last)}`,
})

export const aYear = (state: State, year = thisYear(state)): Period => ({
  from: `${year}-01-01`,
  to: `${year}-12-31`,
  says: year === thisYear(state) ? "this year" : `in ${year}`,
})

export const ever = (state: State): Period => ({
  from: state.since,
  to: state.today,
  says: `since ${monthName(state, monthOf(state.since))}`,
})

const days = (from: string, to: string, says: string): Period => ({ from, to, says })

export function aDay(state: State, date: string) {
  const { today } = state
  const says = date === today ? "today" : date === addDays(today, -1) ? "yesterday" : `on ${dayName(state, date)}`
  return days(date, date, says)
}

const fromTo = (from: string, to: string) => days(from, to, `from ${formatDate(from)} to ${formatDate(to)}`)

/** The seven days from a Sunday. */
const aWeek = (sunday: string, says: string) => days(sunday, addDays(sunday, 6), says)

export { monthsTo } from "@/lib/finance/planning"
export { monthsIn } from "@/lib/finance/reports"

/** The month a period covers from its first day to its last, if that is what it is. */
export function monthIn({ from, to }: Period) {
  const month = monthOf(from)
  return from === firstDay(month) && to === lastDay(month) ? month : null
}

/** The transactions made in a period. */
export const within = (transactions: Transaction[], { from, to }: Pick<Period, "from" | "to">) =>
  transactions.filter((t) => t.date >= from && t.date <= to)

// ─── Finding them in a question ─────────────────────────────────────────────

const MONTH =
  "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may(?! (?:i|we|be|not)\\b)|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?"
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
const YEAR = "20[23]\\d"
const NUMBERS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
]
/** The month each begins in. */
const QUARTERS = { first: 1, second: 4, third: 7, fourth: 10 }
const SEASONS = { spring: 3, summer: 6, autumn: 9, fall: 9 }
/** The day of the month each begins on. */
const WEEKS = { first: 1, second: 8, third: 15, fourth: 22 }

/** "3", "three", "a couple of" and "few", as a number. */
export const numberOf = (word: string) =>
  /^\d+$/.test(word) ? Number(word) : /couple/.test(word) ? 2 : /few/.test(word) ? 3 : NUMBERS.indexOf(word)

const inYear = (year: string, month: number) => `${year}-${String(month).padStart(2, "0")}`

/** The month by a name, the latest one unless a year or "next" says which: in December, "last December" is a year ago. */
function monthNamed(state: State, name: string, year?: string, which?: string) {
  const number = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ").indexOf(name.slice(0, 3)) + 1
  const month = inYear(year ?? thisYear(state), number)
  const now = thisMonth(state)
  if (year) return month
  if (which === "next") return month > now ? month : addMonths(month, 12)
  return month > now || (which === "last" && month === now) ? addMonths(month, -12) : month
}

/** Three months from the one named, the latest to have begun. */
function threeMonths(state: State, start: number) {
  const month = inYear(thisYear(state), start)
  const first = month > thisMonth(state) ? addMonths(month, -12) : month
  return someMonths(state, first, addMonths(first, 2))
}

/** The first month of the quarter that this one is in, or of one some quarters away. */
function quarterOf(state: State, away: number) {
  const quarter = Math.floor((Number(thisMonth(state).slice(5)) - 1) / 3)
  return addMonths(inYear(thisYear(state), 1), (quarter + away) * 3)
}

function rolling(state: State, count: number, unit: string): Period {
  if (unit === "day" || unit === "week") {
    const length = unit === "day" ? count : count * 7
    return days(addDays(state.today, 1 - length), state.today, `in the last ${length} days`)
  }
  // Whole months, so that one of them is not a few days long.
  const length = unit === "month" ? count : count * 12
  const last = lastMonth(state)
  return length === 1 ? aMonth(state, last) : someMonths(state, addMonths(last, 1 - length), last)
}

function around(state: State, which: string, unit: string): Period {
  const away = which === "next" ? 1 : which === "this" || which === "current" ? 0 : -1
  const said = away < 0 ? "last" : which === "current" ? "this" : which
  switch (unit) {
    case "week":
      return aWeek(addDays(sunday(state), away * 7), `${said} week`)
    case "weekend": {
      // The one just gone, until the next begins.
      const saturday = addDays(sunday(state), away > 0 ? 6 : -1)
      return days(saturday, addDays(saturday, 1), `${away > 0 ? "next" : "last"} weekend`)
    }
    case "quarter":
      return someMonths(state, quarterOf(state, away), addMonths(quarterOf(state, away), 2))
    case "year":
      return aYear(state, String(Number(thisYear(state)) + away))
    default:
      return aMonth(state, addMonths(thisMonth(state), away))
  }
}

/** The last one by a name, or the next one when that is what it wants: "next Friday", "by Friday". */
function weekday(state: State, name: string, which?: string): Period {
  const back = (weekdayOf(state.today) - WEEKDAYS.indexOf(name) + 7) % 7
  if (which && /next|by|before|until|till/.test(which)) {
    return aDay(state, addDays(state.today, back === 0 ? 7 : 7 - back))
  }
  return aDay(state, addDays(state.today, -(back === 0 && which === "last" ? 7 : back)))
}

/** The months from one to another, which was a year before when it comes after it: "November to February". */
const monthsFromTo = (state: State, first: string, last: string) =>
  someMonths(state, first > last ? addMonths(first, -12) : first, last)

type Found = Record<string, string>

const rule = (pattern: string, read: (found: Found, state: State) => Period) => ({
  pattern: new RegExp(
    `\\b(?:(?:(?<edge>since|after|before|by|until|till)|in|on|at|over|during|for|of) )?(?:the )?(?:${pattern})\\b`,
    "g"
  ),
  read,
})

/** The ways a question says when, in the order they are looked for, so "March 5" is a day before it is a month. */
const RULES = [
  rule(
    `(?:from|(?<!difference )between) (?<month>${MONTH}) (?<first>\\d{1,2})(?:st|nd|rd|th)? (?:to|and|through|until|till) (?:(?<other>${MONTH}) )?(?<last>\\d{1,2})(?:st|nd|rd|th)?`,
    ({ month, first, other, last }, state) => {
      const from = dayIn(monthNamed(state, month), Number(first))
      return fromTo(from, dayIn(other ? monthNamed(state, other) : monthOf(from), Number(last)))
    }
  ),
  rule(
    `(?:from|(?<!difference )between) (?:the )?(?<first>\\d{1,2})(?:st|nd|rd|th)? (?:to|and|through|until|till) (?:the )?(?<last>\\d{1,2})(?:st|nd|rd|th)(?: (?:of )?(?<name>${MONTH}))?`,
    ({ first, last, name }, state) => {
      const month = name ? monthNamed(state, name) : thisMonth(state)
      return fromTo(dayIn(month, Number(first)), dayIn(month, Number(last)))
    }
  ),
  rule(
    `(?<which>first|second|third|fourth|last) week of (?:(?:the|this) month|(?<name>${MONTH}))`,
    ({ which, name }, state) => {
      const month = name ? monthNamed(state, name) : thisMonth(state)
      const start = which === "last" ? addDays(lastDay(month), -6) : dayIn(month, WEEKS[which as keyof typeof WEEKS])
      return fromTo(start, addDays(start, 6))
    }
  ),
  rule(
    `(?:from|(?<!difference )between) (?<first>${MONTH})(?: (?<year>${YEAR}))? (?:to|and|through|until|till) (?<last>${MONTH})(?: (?<other>${YEAR}))?`,
    ({ first, year, last, other }, state) =>
      monthsFromTo(state, monthNamed(state, first, year ?? other), monthNamed(state, last, other))
  ),
  rule(
    `(?:from|between|since) (?<name>${MONTH})(?: (?<year>${YEAR}))? (?:to|and|through|until|till) (?:now|today|date)`,
    ({ name, year }, state) => {
      const { from, says } = aMonth(state, monthNamed(state, name, year))
      return days(from, state.today, says.replace(/^in /, "since "))
    }
  ),
  rule(`(?<!compared? )(?<first>${MONTH}) (?:to|through|until|till) (?<last>${MONTH})`, ({ first, last }, state) =>
    monthsFromTo(state, monthNamed(state, first), monthNamed(state, last))
  ),
  rule(
    `(?:last|past|previous) (?<count>\\d+|(?:a )?(?:couple of|few)|${NUMBERS.join("|")}) (?<unit>day|week|month|year)s?`,
    ({ count, unit }, state) => rolling(state, numberOf(count), unit)
  ),
  rule(`(?<count>a|${NUMBERS.join("|")}|\\d+) (?<unit>week|month|year)s? ago`, ({ count, unit }, state) => {
    const away = count === "a" ? 1 : numberOf(count)
    if (unit === "month") return aMonth(state, addMonths(thisMonth(state), -away))
    if (unit === "year") return aDay(state, sameDay(state.today, away * -12))
    const start = addDays(sunday(state), away * -7)
    return aWeek(start, `in the week of ${formatDate(start)}`)
  }),
  rule("(?<=since )(?:my |i )?(?:last )?(?:payday|pay day|paycheck|got paid|was paid)", (_, state) => aDay(state, lastPay(state)?.date ?? state.today)),
  rule("past (?<unit>day|week|month|year)", ({ unit }, state) =>
    unit === "month" ? rolling(state, 30, "day") : rolling(state, 1, unit)
  ),
  rule("month before(?: last)?", (_, state) => aMonth(state, addMonths(thisMonth(state), -2))),
  rule("(?:start|beginning) of (?:the|this) year|year to date|ytd", (_, state) => aYear(state)),
  rule("(?<which>last|previous|this|current|next) (?<unit>week|weekend|month|quarter|year)", ({ which, unit }, state) =>
    around(state, which, unit)
  ),
  rule("(?:(?<which>last|this|next) )?(?:all|whole|entire|full|calendar) (?<unit>week|year)", ({ which = "this", unit }, state) =>
    around(state, which, unit)
  ),
  rule("weekend", (_, state) => around(state, "last", "weekend")),
  rule("(?<which>first|second|third|fourth) quarter", ({ which }, state) =>
    threeMonths(state, QUARTERS[which as keyof typeof QUARTERS])
  ),
  rule("q(?<number>[1-4])", ({ number }, state) => threeMonths(state, Number(number) * 3 - 2)),
  rule("(?:last |this )?(?<season>spring|summer|autumn)|(?<=(?:the|last|this) )fall", ({ season }, state) =>
    threeMonths(state, SEASONS[(season ?? "fall") as keyof typeof SEASONS])
  ),
  rule("day before yesterday", (_, state) => aDay(state, addDays(state.today, -2))),
  rule("today|tonight|this morning|this evening", (_, state) => aDay(state, state.today)),
  rule("yesterday|last night", (_, state) => aDay(state, addDays(state.today, -1))),
  rule("tomorrow", (_, { today }) => days(addDays(today, 1), addDays(today, 1), "tomorrow")),
  rule("(?<date>\\d{4}-\\d{2}-\\d{2})", ({ date }, state) => aDay(state, date)),
  rule(`(?<name>${MONTH}) (?<day>\\d{1,2})(?:st|nd|rd|th)?(?: (?<year>${YEAR}))?`, ({ name, day, year }, state) =>
    aDay(state, dayIn(monthNamed(state, name, year), Number(day)))
  ),
  rule(
    `(?<!top )(?<day>\\d{1,2})(?:st|nd|rd|th)?(?: of)? (?<name>${MONTH})(?: (?<year>${YEAR}))?`,
    ({ name, day, year }, state) => aDay(state, dayIn(monthNamed(state, name, year), Number(day)))
  ),
  rule("(?<month>1[0-2]|0?[1-9])/(?<day>3[01]|[12]\\d|0?[1-9])", ({ month, day }, state) =>
    aDay(state, dayIn(inYear(thisYear(state), Number(month)), Number(day)))
  ),
  rule("(?<=the )(?<day>\\d{1,2})(?:st|nd|rd|th)", ({ day }, state) =>
    aDay(state, dayIn(thisMonth(state), Number(day)))
  ),
  rule(`(?:(?<which>last|this|next) )?(?<name>${MONTH})(?: (?<year>${YEAR}))?`, ({ which, name, year }, state) =>
    aMonth(state, monthNamed(state, name, year, which))
  ),
  rule(`(?<!black |good )(?:(?<which>last|this|next) )?(?<name>${WEEKDAYS.join("|")})`, ({ which, name, edge }, state) =>
    weekday(state, name, which ?? edge)
  ),
  rule(`(?<year>${YEAR})`, ({ year }, state) => aYear(state, year)),
  rule("all time|ever", (_, state) => ever(state)),
]

/** The time on one side of a period: "since October", "before November", "by Friday". */
function beside({ since, today }: State, { from, to, says }: Period, edge: string): Period {
  const name = says.replace(/^(in|on|from|so far) /, "")
  if (edge === "since") return days(from, today, `since ${name.replace(/ (to|and) .*/, "")}`)
  if (edge === "after") return days(addDays(to, 1), today, `after ${name}`)
  return days(since, edge === "before" ? addDays(from, -1) : to, `${edge} ${name}`)
}

/** Some words with a few of them crossed out, so that the rest stay where they were. */
export const blanked = (words: string, at: number, length: number) =>
  words.slice(0, at) + "_".repeat(length) + words.slice(at + length)

/** The times a question mentions, in order, and what is left of it without them. */
export function findPeriods(state: State, words: string) {
  const found: { at: number; period: Period }[] = []
  let rest = words
  for (const { pattern, read } of RULES) {
    for (const match of [...rest.matchAll(pattern)]) {
      const period = read(match.groups ?? {}, state)
      const edge = match.groups?.edge
      found.push({ at: match.index, period: edge ? beside(state, period, edge) : period })
      rest = blanked(rest, match.index, match[0].length)
    }
  }
  return { periods: found.sort((a, b) => a.at - b.at).map(({ period }) => period), rest }
}
