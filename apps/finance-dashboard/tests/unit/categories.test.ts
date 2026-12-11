import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import { parseRenamed, SPENDING } from "@/lib/categories"
import { lastMonths, trends } from "@/lib/finance/reports"
import { budgetsFor, spendingByCategory, spentIn } from "@/lib/finance/spending"
import type { Transaction } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"

import { aState } from "./a-state"

/** A state in which money went on every category in November, and none has a limit. */
const state = aState({
  transactions: SPENDING.map(
    (category, i): Transaction => ({
      id: category,
      date: "2026-11-05",
      description: "Something bought",
      category,
      account: "card",
      amount: -(10 + i),
      status: "posted",
    })
  ),
})

describe.each(SPENDING.map((category, i) => [category, 10 + i] as const))("%s, like every category on the list", (category, cost) => {
  test("has a budget, with a limit or without one yet", () => {
    const of = (limits: typeof state.limits) =>
      budgetsFor({ ...state, limits }, "2026-11").find((budget) => budget.category === category)
    expect(of({})).toEqual({ category, spent: cost, limit: undefined })
    expect(of({ [category]: 50 })).toEqual({ category, spent: cost, limit: 50 })
  })
  test("is in the reports, and on the overview", () => {
    expect(trends(state, lastMonths(state, 1)).find((each) => each.category === category)).toMatchObject({ total: cost })
    expect(spendingByCategory(state).find((each) => each.label === category)).toMatchObject({ amount: cost })
  })
  test("is known to the assistant by its name", () => {
    const { text } = answer([`How much did I spend on ${category.toLowerCase()} in November?`], state)
    expect(text).toContain(formatMoney(cost))
    expect(text).toContain(category.toLowerCase())
  })
})

test("the pages list categories as the list does, and leave nothing that was spent out", () => {
  expect(budgetsFor(state, "2026-11").map((budget) => budget.category)).toEqual(SPENDING)
  // Such as what a browser kept from before a category was renamed.
  const old = { ...state.transactions[0]!, id: "old", category: "Pets" as "Dining", amount: -5 }
  const all = { ...state, transactions: [...state.transactions, old] }
  const spent = budgetsFor(all, "2026-11").reduce((total, budget) => total + budget.spent, 0)
  expect(spent).toBe(spentIn(all.transactions, "2026-11"))
})

test("what people have under the name a category had is under the one it has now", () => {
  const kept = { limits: { Dining: 300, Travel: 100 }, transactions: [{ category: "Dining", description: "Dining" }, { category: "Travel" }] }
  expect(parseRenamed(JSON.stringify(kept), new Map([["Dining", "Eating out"]]))).toEqual({
    limits: { "Eating out": 300, Travel: 100 },
    // What people wrote stays as they wrote it.
    transactions: [{ category: "Eating out", description: "Dining" }, { category: "Travel" }],
  })
  expect(parseRenamed(JSON.stringify(kept))).toEqual(kept)
})
