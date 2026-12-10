import { LOCALE } from "@/lib/config"
import { formatChange, formatMoney, formatPercent, formatWhole } from "@/lib/format"

/* How the answers put things. Figures are bold, which is also how Hide amounts finds them. */

export const bold = (text: string) => `**${text}**`
export const money = (amount: number) => bold(formatMoney(amount))
export const whole = (amount: number) => bold(formatWhole(amount))
/** "$44.20 (12%)" */
export const moneyAnd = (amount: number, fraction: number) =>
  bold(`${formatMoney(amount)} (${formatPercent(fraction)})`)
/** "up 1.4%" */
export const upOrDown = (fraction: number) =>
  `${fraction < 0 ? "down" : "up"} ${bold(formatChange(Math.abs(fraction)).replace("+", ""))}`

const and = new Intl.ListFormat(LOCALE, { type: "conjunction" })
/** "dining and travel" */
export const list = (items: string[]) => and.format(items)

/** "1 bill" and "3 bills" */
export const some = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

/** A name for the middle of a sentence. */
export const lower = (text: string) => text.toLowerCase()
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Sentences in a row, without those that do not apply. */
export const sentences = (...each: (string | false | null | undefined)[]) => each.filter(Boolean).join(" ")
