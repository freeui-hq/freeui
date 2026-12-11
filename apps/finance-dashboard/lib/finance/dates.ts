import { WEEK_START } from "@/lib/config"

/**
 * Day arithmetic on ISO dates such as "2026-12-09" and months such as "2026-12". A date is that day
 * in UTC, so the server and every browser count the same days.
 */

const DAY = 86_400_000

/** Days since January 1, 1970, and back. */
export const dayNumber = (date: string) => Date.parse(date) / DAY
export const dateOf = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)

export const addDays = (date: string, days: number) => dateOf(dayNumber(date) + days)
export const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from)
/** 0 is Sunday. */
export const weekdayOf = (date: string) => new Date(Date.parse(date)).getUTCDay()
export const isWeekend = (date: string) => [0, 6].includes(weekdayOf(date))
/** How many days there have been in the week before a day. */
export const daysIntoWeek = (date: string) => (weekdayOf(date) - WEEK_START + 7) % 7

export const monthOf = (date: string) => date.slice(0, 7)
export const dayOfMonth = (date: string) => Number(date.slice(8, 10))
export const firstDay = (month: string) => `${month}-01`

/** Whether some text is a day there is. February 30 reads as March 2, so one that comes back as another is not. */
export const isDay = (text: string) => Number.isFinite(dayNumber(text)) && dateOf(dayNumber(text)) === text
export const isMonth = (text: string) => isDay(firstDay(text))

export function addMonths(month: string, months: number) {
  const [year = 0, number = 1] = month.split("-").map(Number)
  const index = year * 12 + number - 1 + months
  return `${String(Math.floor(index / 12)).padStart(4, "0")}-${String((index % 12) + 1).padStart(2, "0")}`
}

/** Every month from the one a day is in to the one another is in. */
export function monthsFrom(from: string, to: string) {
  const months: string[] = []
  for (let month = monthOf(from); month <= monthOf(to); month = addMonths(month, 1)) months.push(month)
  return months
}

export const daysInMonth = (month: string) => daysBetween(firstDay(month), firstDay(addMonths(month, 1)))
export const lastDay = (month: string) => `${month}-${String(daysInMonth(month)).padStart(2, "0")}`

/** A day of a month, or the month's last day when the month is shorter. */
export const dayIn = (month: string, day: number) =>
  `${month}-${String(Math.min(day, daysInMonth(month))).padStart(2, "0")}`

/** The same day some months earlier or later: a month before March 31 is February 28. */
export const sameDay = (date: string, months: number) => dayIn(addMonths(monthOf(date), months), dayOfMonth(date))
