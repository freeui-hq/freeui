import { TODAY } from "@/lib/config"
import { addDays, addMonths, dayIn, firstDay, lastDay, monthOf, sameDay, weekdayOf } from "@/lib/finance/dates"
import { FIRST_DAY, payday } from "@/lib/finance/sample/ledger"
import { LAST_MONTH, THIS_MONTH } from "@/lib/finance/spending"
import type { Transaction } from "@/lib/finance/types"
import { formatDate } from "@/lib/format"

/** Some days, the first and the last included, and how a sentence says when that was: "in November". */
export type Period = { from: string; to: string; says: string }

const THIS_YEAR = TODAY.slice(0, 4)
/** The Sunday that began this week. */
const SUNDAY = addDays(TODAY, -weekdayOf(TODAY))

/** "November", or "December 2025" when that was in another year. */
export const monthName = (month: string) => formatDate(month, month.startsWith(THIS_YEAR) ? "month" : "monthYear")

/** "Saturday, December 5", or "Dec 12, 2025" when that was last year. */
export const dayName = (date: string) => formatDate(date, date < `${THIS_YEAR}-01-01` ? "full" : "long")

export const aMonth = (month: string): Period => ({
  from: firstDay(month),
  to: lastDay(month),
  says: month === THIS_MONTH ? "so far this month" : `in ${monthName(month)}`,
})

export const someMonths = (first: string, last: string): Period => ({
  from: firstDay(first),
  to: lastDay(last),
  says:
    addMonths(first, 1) === last
      ? `in ${monthName(first)} and ${monthName(last)}`
      : `from ${monthName(first)} to ${monthName(last)}`,
})

export const aYear = (year = THIS_YEAR): Period => ({
  from: `${year}-01-01`,
  to: `${year}-12-31`,
  says: year === THIS_YEAR ? "this year" : `in ${year}`,
})

export const EVER: Period = { from: FIRST_DAY, to: TODAY, says: `since ${monthName(monthOf(FIRST_DAY))}` }

const days = (from: string, to: string, says: string): Period => ({ from, to, says })

export const aDay = (date: string) =>
  days(date, date, date === TODAY ? "today" : date === addDays(TODAY, -1) ? "yesterday" : `on ${dayName(date)}`)

const fromTo = (from: string, to: string) => days(from, to, `from ${formatDate(from)} to ${formatDate(to)}`)

/** The seven days from a Sunday. */
const aWeek = (sunday: string, says: string) => days(sunday, addDays(sunday, 6), says)

/** The last day pay came, today included. */
function lastPayday() {
  let date = TODAY
  while (!payday(date)) date = addDays(date, -1)
  return date
}

/** The month a period covers from its first day to its last, if that is what it is. */
export function monthIn({ from, to }: Period) {
  const month = monthOf(from)
  return from === firstDay(month) && to === lastDay(month) ? month : null
}

/** Every month a period touches, oldest first. */
export function monthsIn({ from, to }: Period) {
  const months = []
  for (let month = monthOf(from); month <= monthOf(to); month = addMonths(month, 1)) months.push(month)
  return months
}

/** Some months up to one, oldest first, and none from before the first transaction. */
export const monthsTo = (last: string, count: number) =>
  Array.from({ length: count }, (_, i) => addMonths(last, i + 1 - count)).filter(
    (month) => firstDay(month) >= FIRST_DAY
  )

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

const inYear = (month: number, year = THIS_YEAR) => `${year}-${String(month).padStart(2, "0")}`

/** The month by a name, the latest one unless a year or "next" says which: in December, "last December" is a year ago. */
function monthNamed(name: string, year?: string, which?: string) {
  const month = inYear("jan feb mar apr may jun jul aug sep oct nov dec".split(" ").indexOf(name.slice(0, 3)) + 1, year)
  if (year) return month
  if (which === "next") return month > THIS_MONTH ? month : addMonths(month, 12)
  return month > THIS_MONTH || (which === "last" && month === THIS_MONTH) ? addMonths(month, -12) : month
}

/** Three months from the one named, the latest to have begun. */
function threeMonths(start: number) {
  const first = inYear(start) > THIS_MONTH ? inYear(start, String(Number(THIS_YEAR) - 1)) : inYear(start)
  return someMonths(first, addMonths(first, 2))
}

/** The first month of the quarter that this one is in, or of one some quarters away. */
const quarterOf = (away: number) => addMonths(inYear(1), (Math.floor((Number(THIS_MONTH.slice(5)) - 1) / 3) + away) * 3)

function rolling(count: number, unit: string): Period {
  if (unit === "day" || unit === "week") {
    const length = unit === "day" ? count : count * 7
    return days(addDays(TODAY, 1 - length), TODAY, `in the last ${length} days`)
  }
  // Whole months, so that one of them is not a few days long.
  const length = unit === "month" ? count : count * 12
  return length === 1 ? aMonth(LAST_MONTH) : someMonths(addMonths(LAST_MONTH, 1 - length), LAST_MONTH)
}

function around(which: string, unit: string): Period {
  const away = which === "next" ? 1 : which === "this" || which === "current" ? 0 : -1
  const said = away < 0 ? "last" : which === "current" ? "this" : which
  switch (unit) {
    case "week":
      return aWeek(addDays(SUNDAY, away * 7), `${said} week`)
    case "weekend": {
      // The one just gone, until the next begins.
      const saturday = addDays(SUNDAY, away > 0 ? 6 : -1)
      return days(saturday, addDays(saturday, 1), `${away > 0 ? "next" : "last"} weekend`)
    }
    case "quarter":
      return someMonths(quarterOf(away), addMonths(quarterOf(away), 2))
    case "year":
      return aYear(String(Number(THIS_YEAR) + away))
    default:
      return aMonth(addMonths(THIS_MONTH, away))
  }
}

/** The last one by a name, or the next one when that is what it wants: "next Friday", "by Friday". */
function weekday(name: string, which?: string): Period {
  const back = (weekdayOf(TODAY) - WEEKDAYS.indexOf(name) + 7) % 7
  if (which && /next|by|before|until|till/.test(which)) return aDay(addDays(TODAY, back === 0 ? 7 : 7 - back))
  return aDay(addDays(TODAY, -(back === 0 && which === "last" ? 7 : back)))
}

/** The months from one to another, which was a year before when it comes after it: "November to February". */
const monthsFromTo = (first: string, last: string) => someMonths(first > last ? addMonths(first, -12) : first, last)

type Found = Record<string, string>

const rule = (pattern: string, read: (found: Found) => Period) => ({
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
    ({ month, first, other, last }) => {
      const from = dayIn(monthNamed(month), Number(first))
      return fromTo(from, dayIn(other ? monthNamed(other) : monthOf(from), Number(last)))
    }
  ),
  rule(
    `(?:from|(?<!difference )between) (?:the )?(?<first>\\d{1,2})(?:st|nd|rd|th)? (?:to|and|through|until|till) (?:the )?(?<last>\\d{1,2})(?:st|nd|rd|th)(?: (?:of )?(?<name>${MONTH}))?`,
    ({ first, last, name }) => {
      const month = name ? monthNamed(name) : THIS_MONTH
      return fromTo(dayIn(month, Number(first)), dayIn(month, Number(last)))
    }
  ),
  rule(
    `(?<which>first|second|third|fourth|last) week of (?:(?:the|this) month|(?<name>${MONTH}))`,
    ({ which, name }) => {
      const month = name ? monthNamed(name) : THIS_MONTH
      const start = which === "last" ? addDays(lastDay(month), -6) : dayIn(month, WEEKS[which as keyof typeof WEEKS])
      return fromTo(start, addDays(start, 6))
    }
  ),
  rule(
    `(?:from|(?<!difference )between) (?<first>${MONTH})(?: (?<year>${YEAR}))? (?:to|and|through|until|till) (?<last>${MONTH})(?: (?<other>${YEAR}))?`,
    ({ first, year, last, other }) => monthsFromTo(monthNamed(first, year ?? other), monthNamed(last, other))
  ),
  rule(`(?<!compared? )(?<first>${MONTH}) (?:to|through|until|till) (?<last>${MONTH})`, ({ first, last }) =>
    monthsFromTo(monthNamed(first), monthNamed(last))
  ),
  rule(
    `(?:last|past|previous) (?<count>\\d+|(?:a )?(?:couple of|few)|${NUMBERS.join("|")}) (?<unit>day|week|month|year)s?`,
    ({ count, unit }) => rolling(numberOf(count), unit)
  ),
  rule(`(?<count>a|${NUMBERS.join("|")}|\\d+) (?<unit>week|month|year)s? ago`, ({ count, unit }) => {
    const away = count === "a" ? 1 : numberOf(count)
    if (unit === "month") return aMonth(addMonths(THIS_MONTH, -away))
    if (unit === "year") return aDay(sameDay(TODAY, away * -12))
    const sunday = addDays(SUNDAY, away * -7)
    return aWeek(sunday, `in the week of ${formatDate(sunday)}`)
  }),
  rule("(?<=since )(?:my |i )?(?:last )?(?:payday|pay day|paycheck|got paid|was paid)", () => aDay(lastPayday())),
  rule("past (?<unit>day|week|month|year)", ({ unit }) => (unit === "month" ? rolling(30, "day") : rolling(1, unit))),
  rule("month before(?: last)?", () => aMonth(addMonths(THIS_MONTH, -2))),
  rule("(?:start|beginning) of (?:the|this) year|year to date|ytd", () => aYear()),
  rule("(?<which>last|previous|this|current|next) (?<unit>week|weekend|month|quarter|year)", ({ which, unit }) =>
    around(which, unit)
  ),
  rule("weekend", () => around("last", "weekend")),
  rule("(?<which>first|second|third|fourth) quarter", ({ which }) =>
    threeMonths(QUARTERS[which as keyof typeof QUARTERS])
  ),
  rule("q(?<number>[1-4])", ({ number }) => threeMonths(Number(number) * 3 - 2)),
  rule("(?:last |this )?(?<season>spring|summer|autumn)|(?<=(?:the|last|this) )fall", ({ season }) =>
    threeMonths(SEASONS[(season ?? "fall") as keyof typeof SEASONS])
  ),
  rule("day before yesterday", () => aDay(addDays(TODAY, -2))),
  rule("today|tonight|this morning|this evening", () => aDay(TODAY)),
  rule("yesterday|last night", () => aDay(addDays(TODAY, -1))),
  rule("tomorrow", () => days(addDays(TODAY, 1), addDays(TODAY, 1), "tomorrow")),
  rule("(?<date>\\d{4}-\\d{2}-\\d{2})", ({ date }) => aDay(date)),
  rule(`(?<name>${MONTH}) (?<day>\\d{1,2})(?:st|nd|rd|th)?(?: (?<year>${YEAR}))?`, ({ name, day, year }) =>
    aDay(dayIn(monthNamed(name, year), Number(day)))
  ),
  rule(
    `(?<!top )(?<day>\\d{1,2})(?:st|nd|rd|th)?(?: of)? (?<name>${MONTH})(?: (?<year>${YEAR}))?`,
    ({ name, day, year }) => aDay(dayIn(monthNamed(name, year), Number(day)))
  ),
  rule("(?<month>1[0-2]|0?[1-9])/(?<day>3[01]|[12]\\d|0?[1-9])", ({ month, day }) =>
    aDay(dayIn(inYear(Number(month)), Number(day)))
  ),
  rule("(?<=the )(?<day>\\d{1,2})(?:st|nd|rd|th)", ({ day }) => aDay(dayIn(THIS_MONTH, Number(day)))),
  rule(`(?:(?<which>last|this|next) )?(?<name>${MONTH})(?: (?<year>${YEAR}))?`, ({ which, name, year }) =>
    aMonth(monthNamed(name, year, which))
  ),
  rule(`(?<!black |good )(?:(?<which>last|this|next) )?(?<name>${WEEKDAYS.join("|")})`, ({ which, name, edge }) =>
    weekday(name, which ?? edge)
  ),
  rule(`(?<year>${YEAR})`, ({ year }) => aYear(year)),
  rule("all time|ever", () => EVER),
]

/** The time on one side of a period: "since October", "before November", "by Friday". */
function beside({ from, to, says }: Period, edge: string): Period {
  const name = says.replace(/^(in|on|from|so far) /, "")
  if (edge === "since") return days(from, TODAY, `since ${name.replace(/ (to|and) .*/, "")}`)
  if (edge === "after") return days(addDays(to, 1), TODAY, `after ${name}`)
  return days(FIRST_DAY, edge === "before" ? addDays(from, -1) : to, `${edge} ${name}`)
}

/** Some words with a few of them crossed out, so that the rest stay where they were. */
export const blanked = (words: string, at: number, length: number) =>
  words.slice(0, at) + "_".repeat(length) + words.slice(at + length)

/** The times a question mentions, in order, and what is left of it without them. */
export function findPeriods(words: string) {
  const found: { at: number; period: Period }[] = []
  let rest = words
  for (const { pattern, read } of RULES) {
    for (const match of [...rest.matchAll(pattern)]) {
      const period = read(match.groups ?? {})
      const edge = match.groups?.edge
      found.push({ at: match.index, period: edge ? beside(period, edge) : period })
      rest = blanked(rest, match.index, match[0].length)
    }
  }
  return { periods: found.sort((a, b) => a.at - b.at).map(({ period }) => period), rest }
}
