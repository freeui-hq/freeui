import { describe, expect, test } from "vitest"

import { balanceOn } from "@/lib/finance/balances"
import { late, occurrences } from "@/lib/finance/bills"
import { paidSince } from "@/lib/finance/payments"
import type { Account, Recurring, State, Transaction } from "@/lib/finance/types"

import { aState } from "./a-state"

/* What pays itself is paid on its day, and nothing else is. */

const daily: Account = { id: "daily", name: "Daily", kind: "checking", opening: 5000 }
const rainy: Account = { id: "rainy", name: "Rainy day", kind: "savings", opening: 0 }
const blue: Account = { id: "blue", name: "Blue card", kind: "credit", opening: -120 }

const monthly = (id: string, some: Partial<Recurring> = {}) =>
  ({ id, name: id, kind: "bill", category: "Bills", account: "daily", day: 10, amount: 40, autopay: true, ...some }) as Recurring
const state = (some: Partial<State> = {}) =>
  aState({ since: "2027-01-01", today: "2027-03-05", accounts: [daily, rainy, blue], ...some })

/** What has been paid since the first day: when, of what, out of which account, and how much. */
const paid = (some: Partial<State>, first = "2027-01-01") =>
  paidSince(state(some), first).map(({ date, description, account, amount }) => [date, description, account, amount])

describe("what pays itself", () => {
  test("is paid every month on its day, or on the last of a month that is shorter", () => {
    expect(paid({ recurring: [monthly("Rent", { day: 31, amount: 900 }), monthly("Music", { kind: "subscription" })] })).toEqual([
      ["2027-01-10", "Music", "daily", -40],
      ["2027-01-31", "Rent", "daily", -900],
      ["2027-02-10", "Music", "daily", -40],
      ["2027-02-28", "Rent", "daily", -900],
    ])
  })
  test("is paid on the first day and on today, and not on either side of them", () => {
    const some = { recurring: [monthly("A", { day: 4 }), monthly("B", { day: 5 }), monthly("C", { day: 6 })] }
    expect(paid(some, "2027-02-05").map(([date]) => date)).toEqual(["2027-02-05", "2027-02-06", "2027-03-04", "2027-03-05"])
  })
  test("is paid once", () => {
    const recurring = [monthly("Music")]
    const some = { recurring, transactions: paidSince(state({ recurring }), "2027-01-01") }
    expect(paid(some)).toEqual([])
    expect(occurrences(state(some), "2027-02")).toMatchObject([{ status: "paid", paidBy: { id: "paid-Music:2027-02" } }])
  })
  test("is paid from the day it begins to the day it is stopped", () => {
    expect(paid({ recurring: [monthly("Music", { from: "2027-01-11", until: "2027-03-01" })] })).toEqual([
      ["2027-02-10", "Music", "daily", -40],
    ])
  })
  test("moves money between accounts, one side in each", () => {
    const recurring = [monthly("To savings", { kind: "transfer", to: "rainy", category: "Transfers", amount: 250 })]
    const transactions = paidSince(state({ recurring }), "2027-02-01")
    expect(transactions.map(({ description, account, amount }) => [description, account, amount])).toEqual([
      ["Transfer to Rainy day", "daily", -250],
      ["Transfer from Daily", "rainy", 250],
    ])
    expect(transactions.map(({ otherSide }) => otherSide)).toEqual(transactions.map(({ id }) => id).toReversed())
  })
  test("pays a card all it owes on the day", () => {
    const tea: Transaction = { id: "tea", date: "2027-02-01", description: "Tea", category: "Dining", account: "blue", amount: -3, status: "posted" }
    const recurring = [monthly("Blue card payment", { kind: "transfer", to: "blue", category: "Transfers", amount: 0 })]
    expect(paid({ recurring, transactions: [tea] })).toEqual([
      ["2027-01-10", "Blue card payment", "daily", -120],
      ["2027-01-10", "Payment received", "blue", 120],
      ["2027-02-10", "Blue card payment", "daily", -3],
      ["2027-02-10", "Payment received", "blue", 3],
    ])
    const then = state({ recurring, transactions: [tea] })
    const after = { ...then, transactions: [...paidSince(then, then.since), tea] }
    expect(balanceOn(after, "blue")).toBe(0)
  })
})

describe("what does not", () => {
  test("waits for someone, and is late once its day has passed", () => {
    const recurring = [monthly("Gas", { autopay: false })]
    expect(paid({ recurring })).toEqual([])
    expect(late(state({ recurring })).map(({ id }) => id)).toEqual(["Gas:2027-01", "Gas:2027-02"])
  })
  test("is pay, which people say has come", () => {
    expect(paid({ recurring: [monthly("Wages", { kind: "income", category: "Income" })] })).toEqual([])
  })
  test("is anything that a frozen card was to pay", () => {
    const card = { id: "c", name: "Daily card", kind: "debit", account: "daily", frozen: true, online: true, contactless: true, abroad: true } as const
    expect(paid({ recurring: [monthly("Gym")], cards: [card] })).toEqual([])
  })
})
