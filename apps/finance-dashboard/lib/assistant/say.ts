import { formatChange, formatMoney, formatPercent, formatWhole } from "@/lib/format"

/* How the answers put things. Figures are bold, which is also how Hide amounts finds them. */

/** "dining and travel", and "1 bill" or "3 bills" */
export { formatCount as some, formatList as list } from "@/lib/format"

export const bold = (text: string) => `**${text}**`
export const money = (amount: number) => bold(formatMoney(amount))
export const whole = (amount: number) => bold(formatWhole(amount))
/** "$44.20 (12%)" */
export const moneyAnd = (amount: number, fraction: number) =>
  bold(`${formatMoney(amount)} (${formatPercent(fraction)})`)
/** "up 1.4%" */
export const upOrDown = (fraction: number) =>
  `${fraction < 0 ? "down" : "up"} ${bold(formatChange(Math.abs(fraction)).replace("+", ""))}`

/** A name for the middle of a sentence. */
export const lower = (text: string) => text.toLowerCase()
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Sentences in a row, without those that do not apply. */
export const sentences = (...each: (string | false | null | undefined)[]) => each.filter(Boolean).join(" ")
