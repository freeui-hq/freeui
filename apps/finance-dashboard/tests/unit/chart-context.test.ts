import { describe, expect, test } from "vitest"

import { lastMonths, monthsBefore, oneOffs } from "@/lib/finance/accounts"
import { netWorthHistory } from "@/lib/finance/balances"
import { sample } from "@/lib/finance/sample"
import { cashFlow, cashFlowSoFar, inAndOut, inMonth } from "@/lib/finance/spending"

const history = netWorthHistory(sample)

describe("the period before", () => {
  test("ends where the shown months begin, and spans as long", () => {
    for (const months of [1, 3, 6]) {
      const shown = lastMonths(history, months)
      const before = monthsBefore(history, months)
      expect(before.length).toBeGreaterThan(0)
      expect(before.at(-1)!.date).toBe(shown[0]!.date)
      expect(before.every(({ date }, i) => i === 0 || date > before[i - 1]!.date)).toBe(true)
    }
  })
  test("is thinned like the shown months once it is long", () => {
    expect(monthsBefore(history, 6).length).toBeLessThan(100)
  })
  test("is empty when the history does not reach back that far", () => {
    expect(monthsBefore(history, 12)).toEqual([])
    expect(monthsBefore([], 6)).toEqual([])
  })
})

describe("one-offs", () => {
  test("are the largest things that happened once, largest first", () => {
    const found = oneOffs(sample, "2026-01-01", "2026-12-31")
    expect(found.map(({ description }) => description)).toEqual(["Annual bonus", "Seaview Lodge", "Brightsmile Dental"])
  })
  test("leave out pay, bills, transfers and small things", () => {
    const all = oneOffs(sample, sample.since, sample.today, 1000)
    expect(all.length).toBeGreaterThan(0)
    for (const t of all) {
      expect(t.settles).toBeUndefined()
      expect(t.otherSide).toBeUndefined()
      expect(t.category).not.toBe("Transfers")
      expect(Math.abs(t.amount)).toBeGreaterThanOrEqual(250)
    }
  })
  test("stay between the two days", () => {
    const found = oneOffs(sample, "2026-06-09", "2026-12-09")
    expect(found.every(({ date }) => date >= "2026-06-09" && date <= "2026-12-09")).toBe(true)
    expect(oneOffs(sample, "2026-12-09", "2026-12-09")).toEqual([])
  })
})

describe("this month so far", () => {
  test("follows the whole months, marked partial", () => {
    const months = cashFlowSoFar(sample)
    expect(months.slice(0, -1)).toEqual(cashFlow(sample))
    const last = months.at(-1)!
    const { income, spending } = inAndOut(inMonth(sample.transactions, "2026-12"))
    expect(last).toEqual({ month: "2026-12", income, spending, partial: true })
  })
  test("is left out until anything comes in or goes out in it", () => {
    const quiet = { ...sample, transactions: sample.transactions.filter((t) => !t.date.startsWith("2026-12")) }
    expect(cashFlowSoFar(quiet)).toEqual(cashFlow(quiet))
  })
})
