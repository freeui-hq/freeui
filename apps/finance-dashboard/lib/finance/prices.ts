import { TODAY } from "@/lib/config"

import { addDays, sameDay } from "./dates"
import { portfolioHistory, positions, priceHistory, priceOf, type Position } from "./investments"
import { cents, changeBetween, sum } from "./money"

/** How far back a price is looked at. */
export type Range = "1W" | "1M" | "3M" | "6M" | "1Y"

const MONTHS = { "1M": 1, "3M": 3, "6M": 6, "1Y": 12 }

/** How much something moved, in money and as a fraction. */
export type Move = { amount: number; percent: number }

const move = (then: number, now: number): Move => ({ amount: cents(now - then), percent: changeBetween(then, now) })

/**
 * A security's closes over a range, its highest and lowest, and the change. The range starts at the
 * last close on or before its first day, so the change is from what the price was then.
 */
export function pricesOver(symbol: string, range: Range) {
  const history = priceHistory(symbol)
  const start = range === "1W" ? addDays(TODAY, -7) : sameDay(TODAY, -MONTHS[range])
  const points = history.slice(Math.max(0, history.findLastIndex((point) => point.date <= start)))
  const by = (better: (a: number, b: number) => boolean) =>
    points.reduce((best, point) => (better(point.value, best.value) ? point : best))
  return {
    points,
    high: by((a, b) => a > b),
    low: by((a, b) => a < b),
    ...move(points[0]!.value, points.at(-1)!.value),
  }
}

/** The close before the last. The day's move is counted from it. */
export const closeBefore = (symbol: string) => priceHistory(symbol).at(-2)?.value ?? priceOf(symbol)

export const dayMove = (symbol: string) => move(closeBefore(symbol), priceOf(symbol))

/** What shares would have made by now, bought at a price. */
export const madeSince = (shares: number, then: number, now: number) => move(cents(shares * then), cents(shares * now))

/** The portfolio's move since the close before, and since everything in it was bought. */
export function portfolioMoves() {
  const [before, last] = portfolioHistory.slice(-2)
  return {
    today: move(before!.value, last!.value),
    allTime: move(sum(positions().map((position) => position.cost)), last!.value),
  }
}

/** What is owned, from what did best to what did worst on the day, or since it was bought. */
export const ranked = (by: "dayChange" | "gainPercent"): Position[] => positions().sort((a, b) => b[by] - a[by])
