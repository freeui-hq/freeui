import { expect, test } from "vitest"

import { checked, flawIn } from "@/lib/finance/check"
import type { State, Transaction } from "@/lib/finance/types"

import { aState } from "./a-state"

const tea: Transaction = {
  id: "tea",
  date: "2026-12-08",
  description: "Tea",
  category: "Dining",
  account: "card",
  amount: -3,
  status: "posted",
}
const state = aState({ transactions: [tea], limits: { Dining: 300 } })

test("a state is what it should be", () => {
  expect(flawIn(state)).toBeUndefined()
  expect(checked(state)).toBe(state)
})

test("what can be left out can be, and may have been kept as null", () => {
  expect(flawIn({ transactions: [{ ...tea, note: "With Hana.", merchant: null }] })).toBeUndefined()
})

test.each([
  ["today", { today: "yesterday" }],
  ["accounts", { accounts: {} }],
  ["accounts[0].kind", { accounts: [{ id: "a", name: "A", kind: "piggy bank", last4: "", institution: "", opening: 0 }] }],
  ["transactions[1].amount", { transactions: [tea, { ...tea, amount: "a lot" }] }],
  ["transactions[0].amount", { transactions: [{ ...tea, amount: NaN }] }],
  ["transactions[0].category", { transactions: [{ ...tea, category: "Boats" }] }],
  ["transactions[0]", { transactions: [null] }],
  ["limits.Dining", { limits: { Dining: "300" } }],
  ["prices.closes.KITE[1]", { prices: { days: [], closes: { KITE: [1, null] } } }],
  ["preferences.alerts.large", { preferences: { twoStep: true, alerts: { bills: true, budgets: true, weekly: true } } }],
])("%s is found to be wrong", (flaw, parts) => {
  expect(flawIn(parts)).toBe(flaw)
})

test("what loadState() returns is said to be wrong, and where", () => {
  expect(() => checked({ ...state, goals: undefined } as unknown as State)).toThrow("goals")
  expect(() => checked(null as unknown as State)).toThrow("state")
})
