import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import { closedOn, dayChange, priceHistory, watchlist } from "@/lib/finance/investments"
import { portfolioHistory, positions } from "@/lib/finance/portfolio"
import { cents, sum } from "@/lib/finance/money"
import { dayMove, madeSince, portfolioMoves, pricesOver, ranked, type Range } from "@/lib/finance/prices"
import { sample } from "@/lib/finance/sample"
import type { Security } from "@/lib/finance/types"

import { aState } from "./a-state"

describe("prices over a range", () => {
  test("start at the last close on or before its first day", () => {
    const first = (range: Range) => pricesOver(sample, "KITE", range)!.points[0]!.date
    expect(first("1W")).toBe("2026-12-02")
    expect(first("1M")).toBe("2026-11-09")
    expect(first("3M")).toBe("2026-09-09")
    expect(first("6M")).toBe("2026-06-09")
    expect(first("1Y")).toBe("2025-12-09")
    expect(pricesOver(sample, "KITE", "1W")!.points.at(-1)!.date).toBe(sample.today)
  })
  test("know their highest, their lowest and their change", () => {
    const { points, high, low, amount, percent } = pricesOver(sample, "LUMO", "3M")!
    const closes = points.map((point) => point.value)
    expect(high.value).toBe(Math.max(...closes))
    expect(low.value).toBe(Math.min(...closes))
    expect(points).toContainEqual(high)
    expect(points).toContainEqual(low)
    expect(amount).toBe(cents(closes.at(-1)! - closes[0]!))
    expect(percent).toBeCloseTo(closes.at(-1)! / closes[0]! - 1, 4)
  })
})

describe("moves", () => {
  test("the day's is since the close before", () => {
    const [before, last] = priceHistory(sample, "TIDE").slice(-2)
    expect(dayMove(sample, "TIDE").amount).toBe(cents(last!.value - before!.value))
  })
  test("the assistant says the day's as the pages do, however small it is", () => {
    expect(answer(["How is the Real Estate Index Fund doing?"], sample).text).toContain("today, down **0.03%**")
  })
  test("what shares made is their number times the change in price", () => {
    expect(madeSince(10, 20, 25)).toEqual({ amount: 50, percent: 0.25 })
    expect(madeSince(4, 10, 7.5)).toEqual({ amount: -10, percent: -0.25 })
  })
  test("the portfolio's are its holdings' together", () => {
    const { today, allTime } = portfolioMoves(sample)
    expect(allTime.amount).toBe(sum(positions(sample).map((position) => position.gain)))
    expect(today.amount).toBe(cents(portfolioHistory(sample).at(-1)!.value - portfolioHistory(sample).at(-2)!.value))
    expect(today.amount).toBeCloseTo(sum(positions(sample).map(({ symbol, shares }) => shares * dayMove(sample, symbol).amount)), 1)
  })
  test("what did best comes first and what did worst last", () => {
    const gains = ranked(sample, "gainPercent")
    expect(gains[0]!.symbol).toBe("KITE")
    expect(gains.at(-1)!.symbol).toBe("LUMO")
    const days = ranked(sample, "dayChange").map((position) => position.dayChange)
    expect(days).toEqual([...days].sort((a, b) => b - a))
  })
})

test("one close is no change, and prices of another day say which", () => {
  const one = { ...sample, prices: { days: ["2026-12-04"], closes: { KITE: [182.4] } } }
  expect(dayChange(one, "KITE")).toBe(0)
  expect([closedOn(sample), closedOn(one), closedOn({ ...sample, prices: { days: [], closes: {} } })]).toEqual([null, "2026-12-04", null])
})

test("the watchlist has what is watched, at what it closed at, and how far it moved that day", () => {
  const security = (symbol: string, watched: boolean): Security => ({ symbol, name: symbol, assetClass: "stocks", about: "", watched })
  const closes = { UP: [10, 20, 25], DOWN: [50, 40, 30], OWNED: [5, 5, 5] }
  const state = aState({
    securities: [security("UP", true), security("DOWN", true), security("OWNED", false)],
    prices: { days: ["2026-12-07", "2026-12-08", "2026-12-09"], closes },
  })
  expect(watchlist(state).map(({ symbol, price, change, history }) => ({ symbol, price, change, history }))).toEqual([
    { symbol: "UP", price: 25, change: 0.25, history: closes.UP },
    { symbol: "DOWN", price: 30, change: -0.25, history: closes.DOWN },
  ])
})
