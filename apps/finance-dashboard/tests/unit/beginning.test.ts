import { describe, expect, test } from "vitest"

import { starters } from "@/lib/assistant/answer"
import { attention } from "@/lib/finance/attention"
import { usualSpending } from "@/lib/finance/planning"
import { monthBehind, spendingByCategory } from "@/lib/finance/spending"
import { stillToAdd } from "@/lib/finance/steps"
import type { Account, Recurring, State, Transaction } from "@/lib/finance/types"
import { inThePast } from "@/lib/format"

import { aState } from "./a-state"

/* What the app says to someone who has only begun with it, which is that and no more. */

const daily: Account = { id: "daily", name: "Daily", kind: "checking", opening: 900 }
const bought = (date: string, category: Transaction["category"], amount: number): Transaction => ({
  id: `${date} ${category}`,
  date,
  description: category,
  category,
  account: "daily",
  amount: -amount,
  status: "posted",
})
const monthly = (kind: "bill" | "subscription" | "income"): Recurring => ({
  id: kind,
  name: kind,
  kind,
  category: "Bills",
  account: "daily",
  day: 12,
  amount: 30,
  autopay: false,
})
const state = (some: Partial<State> = {}) => aState({ since: "2026-12-09", accounts: [daily], ...some })

describe("what comes next", () => {
  test("is everything there is none of yet, and nothing once there is", () => {
    expect(stillToAdd(state())).toEqual(["pay", "bills", "spending", "budget", "goal"])
    expect(stillToAdd(state({ recurring: [monthly("income")], limits: { Dining: 90 } }))).toEqual(["bills", "spending", "goal"])
    expect(stillToAdd(state({ recurring: [monthly("subscription")] }))).not.toContain("bills")
    const all = { recurring: [monthly("income"), monthly("bill")], transactions: [bought("2026-12-09", "Dining", 12)] }
    const goals = [{ id: "boat", name: "A boat", target: 900, saved: 0, monthly: 0 }]
    expect(stillToAdd(state({ ...all, limits: { Dining: 90 }, goals }))).toEqual([])
  })
})

describe("spending in the first month", () => {
  const some = [bought("2026-12-09", "Dining", 12), bought("2026-12-08", "Groceries", 46)]

  test("is this month's, until there has been another", () => {
    const [first, second] = [state({ transactions: some }), state({ transactions: [...some, bought("2026-11-30", "Dining", 8)] })]
    expect([monthBehind(first), monthBehind(second)]).toEqual(["2026-12", "2026-11"])
    expect(starters(first)[0]).toBe("How much was dining in December?")
    expect(starters(second)[0]).toBe("How much was dining in November?")
  })
  test("is not new against a month nobody knows anything of", () => {
    expect(spendingByCategory(state({ transactions: some }), "2026-12")).toEqual([
      { id: "groceries", label: "Groceries", amount: 46 },
      { id: "dining", label: "Dining", amount: 12 },
    ])
    const before = [...some, bought("2026-11-30", "Dining", 8)]
    expect(spendingByCategory(state({ transactions: before }), "2026-12")).toMatchObject([
      { label: "Groceries", amount: 46, previous: 0 },
      { label: "Dining", amount: 12, previous: 8 },
    ])
  })
  test("averages out over the months there have been", () => {
    const lunches = [bought("2026-11-30", "Dining", 90), bought("2026-10-30", "Dining", 30)]
    const average = (since: string) => usualSpending(state({ since, transactions: lunches }), "Dining")
    expect([average("2026-12-01"), average("2026-11-20"), average("2026-10-01"), average("2025-10-01")]).toEqual([0, 90, 60, 40])
  })
})

test("a change is since the first day, when that is nearer than what was asked for", () => {
  const past = (since: string, months: number) => inThePast({ today: "2026-12-09", since }, months)
  expect([past("2026-12-09", 6), past("2026-12-01", 1), past("2026-11-09", 1)]).toEqual(["today", "since Dec 1", "in the past month"])
  expect([past("2026-11-09", 3), past("2025-12-01", 6), past("2025-12-01", 12)]).toEqual([
    "since Nov 9",
    "in the past 6 months",
    "in the past year",
  ])
})

test("savings want a goal once there are any goals", () => {
  const rainy: Account = { id: "rainy", name: "Rainy", kind: "savings", opening: 1200 }
  const goal = { id: "boat", name: "A boat", target: 900, saved: 0, monthly: 0 }
  const kinds = (goals: State["goals"]) => attention(state({ accounts: [rainy], goals })).map(({ kind }) => kind)
  expect([kinds([]), kinds([goal])]).toEqual([[], ["unassigned"]])
})
