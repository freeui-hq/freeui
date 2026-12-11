import { expect, test } from "vitest"

import { balanceHistory, balanceOn } from "@/lib/finance/balances"
import { checked, flawIn } from "@/lib/finance/check"
import { late } from "@/lib/finance/bills"
import type { Recurring, State, Transaction } from "@/lib/finance/types"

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
  expect(checked(state)).toEqual(state)
})

test("what was loaded is put in order: the newest first, and from the day of the oldest", () => {
  const account = { id: "a", name: "A", kind: "checking", opening: 50 } as const
  const on = (date: string) => ({ ...tea, id: date, date, account: "a" })
  const loaded = aState({ accounts: [account], transactions: ["2026-09-01", "2026-12-01", "2026-11-01"].map(on) })
  const then = checked(loaded)
  expect(then.transactions.map(({ date }) => date)).toEqual(["2026-12-01", "2026-11-01", "2026-09-01"])
  expect(then).toMatchObject({ since: "2026-09-01", began: "2026-10-01" })
  // What the account held on October 1 had the older one in it.
  expect([balanceOn(then, "a"), balanceHistory(then, ["a"]).at(-1)?.value]).toEqual([44, 44])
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

test("null is nothing, as an API may have it", () => {
  const { profile } = state
  const account = { id: "a", name: "A", kind: "checking", opening: 0, since: null, limit: null }
  const loaded = { ...state, accounts: [account], profile: { ...profile, image: null }, live: null } as unknown as State
  const then = checked(loaded)
  expect(Object.keys(then.accounts[0]!)).toEqual(["id", "name", "kind", "opening"])
  expect(then).not.toHaveProperty("live")
  expect(then.profile).toEqual(profile)
})

test("a transfer says where it goes, or is not one", () => {
  const save = { id: "s", name: "Save", kind: "transfer", category: "Transfers", account: "a", day: 1, amount: 5, autopay: true }
  const flaw = (to?: unknown) => flawIn({ recurring: [{ ...save, ...(to === undefined ? {} : { to }) }] })
  expect([flaw("b"), flaw(3)]).toEqual([undefined, "recurring[0].to"])
})

test("what was loaded has its bills paid, whether or not it says so", () => {
  const monthly = (id: string, some: object) =>
    ({ id, name: id, kind: "bill", category: "Bills", account: "a", day: 3, amount: 60, autopay: true, ...some }) as Recurring
  const recurring = [monthly("Brightwater Utilities", {}), monthly("Rent", { day: 1, amount: 900, merchant: "Cedar Lane" })]
  const months = ["2026-10", "2026-11", "2026-12"]
  const transactions = months.flatMap((month) => [
    { ...tea, id: `w${month}`, date: `${month}-05`, description: "BRIGHTWATER UTILITIES 0031", amount: -71.2, account: "a" },
    { ...tea, id: `r${month}`, date: `${month}-01`, description: "CEDAR LANE", amount: -900, account: "a" },
  ])
  const loaded = aState({ accounts: [{ id: "a", name: "A", kind: "checking", opening: 0 }], recurring, transactions })
  expect(late(loaded)).toHaveLength(6)
  expect(late(checked(loaded))).toEqual([])
  expect(checked(loaded).transactions.map(({ settles }) => settles)).toContain("Rent:2026-11")
})
