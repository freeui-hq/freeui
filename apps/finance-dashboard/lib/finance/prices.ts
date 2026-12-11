import { addDays, sameDay } from "./dates"
import { investedOn, priceHistory, priceOf } from "./investments"
import { cents, changeBetween, sum } from "./money"
import { positions, type Position } from "./portfolio"
import type { State } from "./types"

/** How far back a price is looked at. */
export type Range = "1W" | "1M" | "3M" | "6M" | "1Y"

const MONTHS = { "1M": 1, "3M": 3, "6M": 6, "1Y": 12 }

/** How much something moved, in money and as a fraction. */
export type Move = { amount: number; percent: number }

const move = (then: number, now: number): Move => ({ amount: cents(now - then), percent: changeBetween(then, now) })

/**
 * A security's closes over a range, its highest and lowest, and the change. The range starts at the
 * last close on or before its first day, so the change is from what the price was then. Null when
 * it has no prices.
 */
export function pricesOver(state: State, symbol: string, range: Range) {
  const history = priceHistory(state, symbol)
  const start = range === "1W" ? addDays(state.today, -7) : sameDay(state.today, -MONTHS[range])
  const points = history.slice(Math.max(0, history.findLastIndex((point) => point.date <= start)))
  const [first] = points
  const last = points.at(-1)
  if (!first || !last) return null
  const by = (better: (a: number, b: number) => boolean) =>
    points.reduce((best, point) => (better(point.value, best.value) ? point : best))
  return {
    points,
    high: by((a, b) => a > b),
    low: by((a, b) => a < b),
    ...move(first.value, last.value),
  }
}

/** The close before the last. The day's move is counted from it. */
export const closeBefore = (state: State, symbol: string) =>
  priceHistory(state, symbol).at(-2)?.value ?? priceOf(state, symbol)

export const dayMove = (state: State, symbol: string) => move(closeBefore(state, symbol), priceOf(state, symbol))

/** What shares would have made by now, bought at a price. */
export const madeSince = (shares: number, then: number, now: number) => move(cents(shares * then), cents(shares * now))

/** The move of all that is owned since the close before, and since it was bought. */
export function portfolioMoves(state: State) {
  const last = investedOn(state)
  const dayBefore = state.prices.days.at(-2)
  return {
    today: move(dayBefore ? investedOn(state, dayBefore) : last, last),
    allTime: move(sum(state.holdings.map(({ cost }) => cost)), last),
  }
}

/** What is owned, from what did best to what did worst on the day, or since it was bought. */
export const ranked = (state: State, by: "dayChange" | "gainPercent"): Position[] =>
  positions(state).sort((a, b) => b[by] - a[by])
