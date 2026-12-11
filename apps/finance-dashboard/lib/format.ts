import { CURRENCY, LOCALE } from "@/lib/config"
import { dayOfMonth, daysBetween, firstDay, lastDay, monthOf, sameDay } from "@/lib/finance/dates"
import { goalOutlook } from "@/lib/finance/goals"
import { cents, changeBetween, hasPercent } from "@/lib/finance/money"
import { coversGoals } from "@/lib/finance/planning"
import type { Goal, State } from "@/lib/finance/types"

const number = (options: Intl.NumberFormatOptions) => new Intl.NumberFormat(LOCALE, options)
const date = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: "UTC" })

/** For what takes the options itself, beside a locale. */
export const moneyOptions: Intl.NumberFormatOptions = { style: "currency", currency: CURRENCY }

/** What Number Ticker takes to write an amount as formatMoney does. */
export const tickerMoney = { format: moneyOptions, locales: LOCALE }

const money = number(moneyOptions)
const wholeMoney = number({ ...moneyOptions, maximumFractionDigits: 0 })
const signedMoney = number({ ...moneyOptions, signDisplay: "exceptZero" })
const percent = number({ style: "percent", maximumFractionDigits: 0 })
const rate = number({ style: "percent", maximumFractionDigits: 2 })
const signedPercent = number({ style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" })
const finePercent = number({ style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" })
const plain = number({ maximumFractionDigits: 4 })

const parts = money.formatToParts(0)
const placeOf = (type: Intl.NumberFormatPartTypes) => parts.findIndex((part) => part.type === type)

/** "$" */
export const currencySymbol = parts[placeOf("currency")]?.value ?? CURRENCY
/** Whether it goes after an amount, as in "12,50 €". */
export const isSymbolLast = placeOf("currency") > placeOf("integer")

/** A true minus sign is as wide as the plus, so columns of changes line up. */
const minus = (text: string) => text.replace("-", "−")

/** $1,234.50 */
export const formatMoney = (amount: number) => minus(money.format(amount))
/** $1,235 */
export const formatWhole = (amount: number) => minus(wholeMoney.format(amount))
/** +$1,234.50 or −$1,234.50 */
export const formatSigned = (amount: number) => minus(signedMoney.format(amount))
/** 12% */
export const formatPercent = (fraction: number) => minus(percent.format(fraction))
/** 4.2%, for interest. */
export const formatRate = (fraction: number) => rate.format(fraction)
/** +1.4% */
export const formatChange = (fraction: number) => minus(signedPercent.format(fraction))
/** +$120.00 (+1.4%) */
export const formatRise = (then: number, now: number) =>
  formatSigned(cents(now - then)) + (hasPercent(then, now) ? ` (${formatChange(changeBetween(then, now))})` : "")
/** +1.42%, for prices, where a tenth of a percent is a lot. */
export const formatFineChange = (fraction: number) => minus(finePercent.format(fraction))
/** 1,038.226 */
export const formatNumber = (n: number) => minus(plain.format(n))

/** "1 bill" or "1,200 bills" */
export const formatCount = (count: number, one: string, many = `${one}s`) => `${formatNumber(count)} ${count === 1 ? one : many}`

const and = new Intl.ListFormat("en", { type: "conjunction" })
/** "Dining, Travel, and Health", in English like the sentences it is for. */
export const formatList = (things: string[]) => and.format(things)

const dates = {
  /** Dec 9 */
  short: date({ month: "short", day: "numeric" }),
  /** Dec 9, 2026 */
  full: date({ month: "short", day: "numeric", year: "numeric" }),
  /** Wednesday, December 9 */
  long: date({ weekday: "long", month: "long", day: "numeric" }),
  /** Wed */
  weekday: date({ weekday: "short" }),
  /** December */
  month: date({ month: "long" }),
  /** Dec */
  shortMonth: date({ month: "short" }),
  /** December 2026 */
  monthYear: date({ month: "long", year: "numeric" }),
  /** Dec 2026 */
  shortMonthYear: date({ month: "short", year: "numeric" }),
}

const order = dates.short.formatToParts(0).map(({ type }) => type)
/** Whether a day goes before its month, as in "9 Dec". */
const isDayFirst = order.indexOf("day") < order.indexOf("month")

/** A date, "2026-12-09", or a month, "2026-12", written out. */
export const formatDate = (iso: string, style: keyof typeof dates = "short") =>
  dates[style].format(Date.parse(iso.length === 7 ? `${iso}-01` : iso))

/** Some days, by the first and the last: "June to November 2026", "December 1 to 9, 2026" or "Nov 28 to Dec 4, 2026". */
export function formatPeriod({ from, to }: { from: string; to: string }) {
  const [first, last] = [monthOf(from), monthOf(to)]
  const year = to.slice(0, 4)
  const isThatYear = from.startsWith(year)
  if (from === firstDay(first) && to === lastDay(last)) {
    const until = formatDate(last, "monthYear")
    return first === last ? until : `${formatDate(first, isThatYear ? "month" : "monthYear")} to ${until}`
  }
  if (from === to) return formatDate(to, "full")
  if (first === last) {
    const days = `${dayOfMonth(from)} to ${dayOfMonth(to)}`
    return isDayFirst ? `${days} ${formatDate(last, "monthYear")}` : `${formatDate(last, "month")} ${days}, ${year}`
  }
  return `${formatDate(from, isThatYear ? "short" : "full")} to ${formatDate(to, "full")}`
}

/** "At today's close", or at that of the day prices are from. */
export const atClose = (day: string | null) => (day ? `At the close on ${formatDate(day)}` : "At today's close")

/** "in the past 3 months" or, for someone who has not been here as long as that, "since Dec 1". */
export function inThePast({ today, since }: Pick<State, "today" | "since">, months: number) {
  if (since === today) return "today"
  if (sameDay(today, -months) < since) return `since ${formatDate(since)}`
  return `in the past ${months === 1 ? "month" : months === 12 ? "year" : `${months} months`}`
}

/** "Today", "Yesterday", "3 days ago" or "Dec 1", counted back from today. */
export function ago(iso: string, today: string) {
  const days = daysBetween(iso, today)
  if (days === 0) return "Today"
  if (days === 1) return "Yesterday"
  return days > 0 && days < 7 ? `${days} days ago` : formatDate(iso)
}

/** "Today", "Yesterday" or "Saturday, December 5", to head a day in a list. Other years say which. */
export function dayName(iso: string, today: string) {
  const days = daysBetween(iso, today)
  if (days === 0) return "Today"
  if (days === 1) return "Yesterday"
  const year = iso.slice(0, 4)
  return year === today.slice(0, 4) ? formatDate(iso, "long") : `${formatDate(iso, "long")}, ${year}`
}

/** "Today", "Tomorrow", "in 3 days" or "3 days ago". */
export function until(iso: string, today: string) {
  const days = daysBetween(today, iso)
  if (days === 0) return "today"
  if (days === 1) return "tomorrow"
  if (days === -1) return "yesterday"
  return days > 0 ? `in ${days} days` : `${-days} days ago`
}

/** When a goal is reached, in a few words: "By May 2027" or "Reached". */
export function outlookIn(goal: Goal, state: State) {
  const { left, reachedBy, isFar, onTrack } = goalOutlook(goal, state.today)
  if (left === 0) return "Reached"
  if (isFar) return "In more than a hundred years"
  if (!reachedBy) return "Nothing set aside"
  const when = `${onTrack ? "By" : "Late:"} ${formatDate(reachedBy, "monthYear")}`
  return coversGoals(state) ? when : `${when}, if you save for it`
}

/** The first letters of the first two capitalised words, so "Transfer to savings" is "T". */
export function initials(name: string) {
  const words = name.match(/[\p{L}\p{N}]+/gu) ?? []
  const capitals = words.filter((word) => /^\p{Lu}/u.test(word))
  return (capitals.length ? capitals : words)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
}

// ─── Amounts that people type ───────────────────────────────────────────────

/** An amount as the locale writes it, for a field: "1,250.00". */
export function writeAmount(
  amount: number,
  { locale = LOCALE, ...options }: Intl.NumberFormatOptions & { locale?: string } = {}
) {
  const { maximumFractionDigits } = money.resolvedOptions()
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: maximumFractionDigits,
    maximumFractionDigits,
    ...options,
  }).format(amount)
}

/** How a locale writes numbers: its digits from 0 to 9, and the mark it has before the cents. */
function waysOf(locale: string) {
  const digits = [...new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210)].reverse()
  const [mark] = new Intl.NumberFormat(locale).formatToParts(0.5).filter(({ type }) => type === "decimal")
  return { digits, mark: mark?.value === "," ? "," : "." }
}
const here = waysOf(LOCALE)

/** An amount without its sign, its symbol and the spaces around it: "kr. 1 250,00" is "1 250,00". */
function bare(text: string, digits: string[]) {
  // "5k" is not five.
  if (/\d ?[km](?!\p{L})/iu.test(text)) return undefined
  const plain = text
    .normalize("NFKC")
    .replace(/\p{Nd}/gu, (digit) => (digits.includes(digit) ? String(digits.indexOf(digit)) : digit))
    // Arabic has marks of its own.
    .replaceAll("\u066b", ".")
    .replaceAll("\u066c", ",")
    .replaceAll("’", "'")
    .replace(/\p{L}+\.?/gu, "_")
  return /^\D*?([.,]?\d(?:[\d.,' ]*\d)?[.,]?)\D*$/.exec(plain)?.[1]
}

/**
 * Everything an amount could mean. "12,50", "$1,250.00", "1.250,00" and "1 250,00" mean one thing
 * wherever they are typed: a mark with one or two digits after it comes before the cents, and one
 * with three after it between the thousands. But three after the mark that the locale has before
 * the cents, "1.250" in English, could be either. Pass `mark` when it is known which one that is.
 */
export function readAmounts(text: string, { locale = LOCALE, mark }: { locale?: string; mark?: string } = {}) {
  const ways = locale === LOCALE ? here : waysOf(locale)
  const amount = bare(text, ways.digits)
  if (!amount) return []

  /** What it means with this mark before the cents, if there are as many digits after it. */
  const read = (mark: string, count: string) => {
    const thousands = `[1-9]\\d{0,2}([${mark === "." ? "," : "."}' ])(?:\\d{2,3}\\2)*\\d{3}`
    const found = new RegExp(`^(\\d*|${thousands})(?:\\${mark}(\\d${count}))?$`).exec(amount)
    return found ? [cents(Number(`${found[1].replace(/\D/g, "")}.${found[3] ?? ""}`))] : []
  }
  if (mark) return read(mark, "*")
  const isUnclear = /^\d{1,3}[.,]\d{3}$/.test(amount)
  return [...new Set([...read(".", "{0,2}"), ...read(",", "{0,2}"), ...(isUnclear ? read(ways.mark, "{3}") : [])])]
}

/** The amount someone typed. Null when it is not one, or could be two. */
export function parseAmount(text: string, locale = LOCALE) {
  const [amount, ...others] = readAmounts(text, { locale })
  return amount === undefined || others.length ? null : amount
}
