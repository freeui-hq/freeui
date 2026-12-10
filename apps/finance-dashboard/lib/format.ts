import { CURRENCY, LOCALE } from "@/lib/config"
import { dayOfMonth, daysBetween, firstDay, lastDay, monthOf } from "@/lib/finance/dates"
import { goalOutlook } from "@/lib/finance/goals"
import type { Goal } from "@/lib/finance/types"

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

/** "$" */
export const currencySymbol =
  number(moneyOptions)
    .formatToParts(0)
    .find((part) => part.type === "currency")?.value ?? CURRENCY

/** Reads an amount someone typed: "1,234.5" and "$1,234.50" are both 1234.5. Null when it is not one. */
export function parseAmount(text: string) {
  const cleaned = text.replace(/[^\d.]/g, "")
  if (!/^\d*\.?\d{0,2}$/.test(cleaned) || !/\d/.test(cleaned)) return null
  return Number(cleaned)
}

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
/** +1.42%, for prices, where a tenth of a percent is a lot. */
export const formatFineChange = (fraction: number) => minus(finePercent.format(fraction))
/** 1,038.226 */
export const formatNumber = (n: number) => minus(plain.format(n))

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
}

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
  if (first === last) return `${formatDate(last, "month")} ${dayOfMonth(from)} to ${dayOfMonth(to)}, ${year}`
  return `${formatDate(from, isThatYear ? "short" : "full")} to ${formatDate(to, "full")}`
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
export function outlookIn(goal: Goal, today: string) {
  const { left, reachedBy, isFar, onTrack } = goalOutlook(goal, today)
  if (left === 0) return "Reached"
  if (isFar) return "In more than a hundred years"
  return reachedBy ? `${onTrack ? "By" : "Late:"} ${formatDate(reachedBy, "monthYear")}` : "Nothing set aside"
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
