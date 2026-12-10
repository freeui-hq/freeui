import { describe, expect, test } from "vitest"

import { TODAY } from "@/lib/config"
import { portfolioHistory, positions, priceHistory } from "@/lib/finance/investments"
import { cents, sum } from "@/lib/finance/money"
import { dayMove, madeSince, portfolioMoves, pricesOver, ranked } from "@/lib/finance/prices"

describe("prices over a range", () => {
  test("start at the last close on or before its first day", () => {
    const first = (range: Parameters<typeof pricesOver>[1]) => pricesOver("KITE", range).points[0]!.date
    expect(first("1W")).toBe("2026-12-02")
    expect(first("1M")).toBe("2026-11-09")
    expect(first("3M")).toBe("2026-09-09")
    expect(first("6M")).toBe("2026-06-09")
    expect(first("1Y")).toBe("2025-12-09")
    expect(pricesOver("KITE", "1W").points.at(-1)!.date).toBe(TODAY)
  })
  test("know their highest, their lowest and their change", () => {
    const { points, high, low, amount, percent } = pricesOver("LUMO", "3M")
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
    const [before, last] = priceHistory("TIDE").slice(-2)
    expect(dayMove("TIDE").amount).toBe(cents(last!.value - before!.value))
  })
  test("what shares made is their number times the change in price", () => {
    expect(madeSince(10, 20, 25)).toEqual({ amount: 50, percent: 0.25 })
    expect(madeSince(4, 10, 7.5)).toEqual({ amount: -10, percent: -0.25 })
  })
  test("the portfolio's are its holdings' together", () => {
    const { today, allTime } = portfolioMoves()
    expect(allTime.amount).toBe(sum(positions().map((position) => position.gain)))
    expect(today.amount).toBe(cents(portfolioHistory.at(-1)!.value - portfolioHistory.at(-2)!.value))
    expect(today.amount).toBeCloseTo(sum(positions().map(({ symbol, shares }) => shares * dayMove(symbol).amount)), 1)
  })
  test("what did best comes first and what did worst last", () => {
    const gains = ranked("gainPercent")
    expect(gains[0]!.symbol).toBe("KITE")
    expect(gains.at(-1)!.symbol).toBe("LUMO")
    const days = ranked("dayChange").map((position) => position.dayChange)
    expect(days).toEqual([...days].sort((a, b) => b - a))
  })
})
