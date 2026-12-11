import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import type { Category } from "@/lib/categories"
import { moved } from "@/lib/finance/accounts"
import { sum } from "@/lib/finance/money"
import { budgetTotal, spendingUpTo } from "@/lib/finance/planning"
import { flowsIn, KEPT, keptByMonth, lastMonths, places, reportCsv, totalsIn, trends, within } from "@/lib/finance/reports"
import {
  budgetsFor,
  cashFlow,
  costOf,
  inAndOut,
  nameOf,
  spendingByCategory,
  spendingByDay,
  spentIn,
} from "@/lib/finance/spending"
import type { Account, State, Transaction } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"

import { aState } from "./a-state"

const card: Account = { id: "card", name: "Card", kind: "credit", last4: "1", institution: "A bank", opening: 0 }

/** A ledger: each line is a date, a category, an amount and, if it matters, what it was. */
const ledger = (...lines: [date: string, category: Category, amount: number, description?: string][]): Transaction[] =>
  lines.map(([date, category, amount, description = category], i) => ({
    id: String(i),
    date,
    category,
    amount,
    description,
    account: "card",
    status: "posted",
  }))

const state = (transactions: Transaction[]): State =>
  aState({ accounts: [card], transactions, limits: { Dining: 100, Shopping: 100, Travel: 100 } })

const NOV = "2026-11"
const november = { from: "2026-11-01", to: "2026-11-30" }
const amounts = (flows: { label: string; amount: number }[]) => Object.fromEntries(flows.map((flow) => [flow.label, flow.amount]))

describe("money back", () => {
  test("takes away from what its category cost in the month", () => {
    const some = ledger(["2026-11-02", "Shopping", -150], ["2026-11-20", "Shopping", 40], ["2026-11-21", "Dining", -10])
    expect(spentIn(some, NOV, "Shopping")).toBe(110)
    expect(totalsIn(some, november)).toEqual({ income: 0, spending: 120, kept: -120 })
  })

  test("beyond what its category cost has come in, and the category has cost nothing", () => {
    const some = ledger(
      ["2026-11-01", "Income", 1000, "Salary"],
      ["2026-11-02", "Shopping", -150],
      ["2026-11-20", "Shopping", 586.4],
      ["2026-11-21", "Dining", -10]
    )
    expect(spentIn(some, NOV, "Shopping")).toBe(0)
    expect(spentIn(some, NOV)).toBe(10)
    expect(totalsIn(some, november)).toEqual({ income: 1436.4, spending: 10, kept: 1426.4 })
    const { sources, uses } = flowsIn(some, november)
    expect(amounts(sources)).toEqual({ Salary: 1000, "Shopping refunds": 436.4 })
    expect(amounts(uses)).toEqual({ Kept: 1426.4, Dining: 10 })
    expect(moved(state(some), card, NOV)).toEqual({ in: 1436.4, out: 10 })
    expect(answer(["How much did I spend on shopping in November?"], state(some)).text).toContain(formatMoney(0))
    expect(answer(["How much did I spend in November?"], state(some)).text).toContain(formatMoney(10))
    expect(answer(["How much came in in November?"], state(some)).text).toContain(formatMoney(1436.4))
  })

  test("does not reach back into another month", () => {
    const some = ledger(["2026-10-02", "Shopping", -150], ["2026-11-20", "Shopping", 150])
    expect(spentIn(some, "2026-10", "Shopping")).toBe(150)
    expect(spentIn(some, NOV, "Shopping")).toBe(0)
    // Two months are what each of them is.
    expect(totalsIn(some, { from: "2026-10-01", to: "2026-11-30" })).toEqual({ income: 150, spending: 150, kept: 0 })
  })

  test("is not spending on the day it comes", () => {
    const some = ledger(["2026-11-20", "Shopping", 150], ["2026-11-20", "Dining", -10])
    expect(spendingByDay(some).get("2026-11-20")).toBe(10)
  })

  test("that was earned and paid back is money out", () => {
    const some = ledger(["2026-11-02", "Income", -80, "Overpaid"])
    expect(totalsIn(some, november)).toEqual({ income: 0, spending: 80, kept: -80 })
  })
})

describe("whatever happened, every page says the same", () => {
  /** The same numbers every time, so that a test that fails can be run again. */
  function seeded(seed: number) {
    return () => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return seed / 2147483648
    }
  }

  test.each(Array.from({ length: 40 }, (_, seed) => seed))("ledger %i", (seed) => {
    const random = seeded(seed + 1)
    const pick = <T>(all: T[]) => all[Math.floor(random() * all.length)]!
    const lines = Array.from({ length: 60 }, (): [string, Category, number, string?] => {
      const date = `2026-${pick(["10", "11"])}-${String(1 + Math.floor(random() * 28)).padStart(2, "0")}`
      const amount = Math.round(random() * 40000) / 100
      const category = pick<Category>(["Dining", "Shopping", "Travel", "Income", "Transfers"])
      if (category === "Income") return [date, category, amount, pick(["Salary", "Interest"])]
      return [date, category, random() < 0.45 ? amount : -amount, pick(["Little Fig", "Harbor Home", "Skylark Air"])]
    })
    const all = state(ledger(...lines))
    const both = lastMonths(all, 2)
    const totals = totalsIn(all.transactions, both)

    for (const month of ["2026-10", NOV]) {
      const spent = spentIn(all.transactions, month)
      expect(sum(budgetsFor(all, month).map((budget) => budget.spent))).toBe(spent)
      expect(sum(spendingByCategory(all, month).map((each) => each.amount))).toBe(spent)
      expect(budgetTotal(all, month).spent).toBe(spent)
      expect(sum(["Dining", "Shopping", "Travel"].map((category) => spendingUpTo(all, category, month, 1)[0]!.spent))).toBe(spent)
      expect(cashFlow(all).find((each) => each.month === month)).toMatchObject({ spending: spent })
    }
    const months = cashFlow(all)
    expect(sum(months.map((each) => each.income))).toBe(totals.income)
    expect(sum(months.map((each) => each.spending))).toBe(totals.spending)
    expect(sum(trends(all, both).map((each) => each.total))).toBe(totals.spending)
    expect(costOf(all.transactions)).toBe(totals.spending)

    const { sources, uses } = flowsIn(all.transactions, both)
    const listed = (flows: { id: string; amount: number }[]) => sum(flows.filter(({ id }) => id !== KEPT).map(({ amount }) => amount))
    expect(listed(sources)).toBe(totals.income)
    expect(listed(uses)).toBe(totals.spending)
    expect(sum(sources.map(({ amount }) => amount))).toBe(sum(uses.map(({ amount }) => amount)))
    expect([...sources, ...uses].every(({ amount }) => amount > 0)).toBe(true)

    // A stream and a shop lead to the transactions they are made of.
    const some = within(all.transactions, both)
    for (const { id, of, amount } of [...sources, ...uses].filter(({ id }) => id !== KEPT)) {
      const { income, spending } = inAndOut(some.filter((t) => t.category === of!.category && nameOf(t) === (of!.name ?? nameOf(t))))
      expect(id.startsWith("in:") ? income : spending).toBe(amount)
    }
    for (const { name, amount } of places(all.transactions, both)) {
      expect(costOf(some.filter((t) => nameOf(t) === name))).toBe(amount)
    }

    const rows = reportCsv(all.transactions, both).split("\r\n")
    expect(rows).toContain(`Came in,Total,${totals.income.toFixed(2)}`)
    expect(rows).toContain(`Went out,Total,${totals.spending.toFixed(2)}`)
    expect(answer(["How much did I spend in October and November?"], all).text).toContain(formatMoney(totals.spending))
  })
})

describe("a month with nothing in it", () => {
  const quiet = state(ledger(["2026-08-05", "Income", 100, "Salary"], ["2026-08-06", "Dining", -40], ["2026-11-06", "Dining", -10]))
  const since = { ...quiet, since: "2026-07-01" }

  test("is a month of cash flow like any other", () => {
    expect(cashFlow(since)).toEqual([
      { month: "2026-07", income: 0, spending: 0 },
      { month: "2026-08", income: 100, spending: 40 },
      { month: "2026-09", income: 0, spending: 0 },
      { month: "2026-10", income: 0, spending: 0 },
      { month: "2026-11", income: 0, spending: 10 },
    ])
  })
  test("is kept none of, rather than left out", () => {
    const kept = keptByMonth(since.transactions, lastMonths(since, 3))
    expect(kept).toHaveLength(12)
    expect(kept.at(-1)).toEqual({ month: "2026-11", value: null })
    expect(kept.find((each) => each.month === "2026-08")).toEqual({ month: "2026-08", value: 0.6 })
    expect(kept.find((each) => each.month === "2026-09")).toEqual({ month: "2026-09", value: null })
  })
  test("is in an average month", () => {
    // Of five whole months, $60 was kept in one and $10 more spent than earned in another.
    expect(answer(["What's my savings rate?"], since).text).toContain(formatMoney(50))
  })
})
