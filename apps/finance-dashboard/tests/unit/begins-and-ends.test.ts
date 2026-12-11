import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import { cardPayment } from "@/lib/finance/accounts"
import {
  late,
  nextDue,
  nextPay,
  nextUnpaid,
  occurrences,
  running,
  upcomingBills,
  yearlyCost,
} from "@/lib/finance/bills"
import { canArrive, canPay, leftToSpend, monthlyPay, monthlySaving } from "@/lib/finance/planning"
import { withTransactions } from "@/lib/finance/since"
import type { Account, Recurring, State, Transaction } from "@/lib/finance/types"

import { aState } from "./a-state"

/* What comes every month begins on a day, which is the one it was added on, and can be stopped. */

const accounts: Account[] = [
  { id: "daily", name: "Daily", kind: "checking", opening: 900 },
  { id: "rainy", name: "Rainy", kind: "savings", opening: 0 },
  { id: "blue", name: "Blue card", kind: "credit", opening: -80 },
]
const monthly = (id: string, day: number, more: Partial<Recurring> & { to?: string } = {}) =>
  ({ id, name: id, kind: "bill", category: "Bills", account: "daily", day, amount: 40, autopay: false, ...more }) as Recurring
const paid = (settles: string, date: string): Transaction => ({
  id: settles,
  date,
  description: settles,
  category: "Bills",
  account: "daily",
  amount: -40,
  status: "posted",
  settles,
})

/** December 9, after a year of looking back. */
const state = (recurring: Recurring[], more: Partial<State> = {}) =>
  aState({ since: "2025-12-01", accounts, recurring, ...more })
const due = (found: State, month?: string) => occurrences(found, month).map(({ due, status }) => [due, status])

describe("a bill that was added today", () => {
  const from = "2026-12-09"

  test("has never been late", () => {
    for (const day of [1, 8, 9, 10, 31]) expect(late(state([monthly("Water", day, { from })]))).toEqual([])
    expect(late(state([monthly("Water", 8)]))).toHaveLength(13)
  })
  test("is first due on the day it falls on, today or after", () => {
    expect(due(state([monthly("Water", 8, { from })]))).toEqual([])
    expect(due(state([monthly("Water", 8, { from })]), "2027-01")).toEqual([["2027-01-08", "due"]])
    expect(due(state([monthly("Water", 9, { from })]))).toEqual([["2026-12-09", "due"]])
    expect(due(state([monthly("Water", 31, { from })]))).toEqual([["2026-12-31", "due"]])
    expect(due(state([monthly("Water", 31, { from })]), "2026-11")).toEqual([])
  })
  test("says when that is before it is added", () => {
    const next = (day: number, kind: Recurring["kind"] = "bill", today = "2026-12-09") => nextDue(aState({ today }), { day, kind })
    expect([next(9), next(10), next(8), next(31)]).toEqual(["2026-12-09", "2026-12-10", "2027-01-08", "2026-12-31"])
    expect(next(31, "bill", "2027-02-10")).toBe("2027-02-28")
    // The 12th is a Saturday, and pay comes on the Monday.
    expect(next(12, "income")).toBe("2026-12-14")
    expect(upcomingBills(state([monthly("Water", 8, { from })])).map((bill) => bill.due)).toEqual([next(8)])
  })
})

test("a bill is next to be paid when it has not been", () => {
  const next = (day: number, transactions: Transaction[] = []) =>
    nextUnpaid(state([monthly("Water", day)], { since: "2026-12-01", transactions }), "Water")
  expect([next(7), next(28)]).toEqual(["2026-12-07", "2026-12-28"])
  // This month's is paid, whatever day it is moved to.
  const december = [paid("Water:2026-12", "2026-12-07")]
  expect([next(7, december), next(28, december)]).toEqual(["2027-01-07", "2027-01-28"])
})

describe("a bill that was stopped", () => {
  const until = "2026-12-06"
  const gym = monthly("Gym", 7, { until })
  const stopped = state([gym], { since: "2026-11-01", transactions: [paid("Gym:2026-11", "2026-11-07")] })

  test("does not come again, and is not late", () => {
    expect(late(stopped)).toEqual([])
    expect(due(stopped)).toEqual([])
    expect(due(stopped, "2027-01")).toEqual([])
    expect(due({ ...stopped, recurring: [monthly("Gym", 7)] })).toEqual([["2026-12-07", "overdue"]])
  })
  test("has been paid when it was", () => {
    expect(due(stopped, "2026-11")).toEqual([["2026-11-07", "paid"]])
    // Even after it was stopped.
    const after = { ...stopped, transactions: [paid("Gym:2026-12", "2026-12-09"), ...stopped.transactions] }
    expect(due(after)).toEqual([["2026-12-07", "paid"]])
  })
  test("goes on until its last day", () => {
    expect(running(stopped)).toEqual([])
    expect(running({ ...stopped, today: until })).toEqual([gym])
  })
})

test("what has been stopped is in no figure of what is to come", () => {
  const all = (until?: string) =>
    state([
      monthly("Gym", 12, until ? { until } : {}),
      monthly("Music", 13, { kind: "subscription", ...(until ? { until } : {}) }),
      monthly("Pay", 15, { kind: "income", autopay: true, ...(until ? { until } : {}) }),
      monthly("Save", 20, { kind: "transfer", to: "rainy", autopay: true, ...(until ? { until } : {}) }),
      monthly("Card", 21, { kind: "transfer", to: "blue", autopay: true, ...(until ? { until } : {}) }),
    ], { since: "2026-12-09", limits: { Bills: 100 } })
  const figures = (found: State) => ({
    year: [yearlyCost(found, "bill"), yearlyCost(found, "subscription")],
    pay: [monthlyPay(found), nextPay(found)?.due],
    saving: monthlySaving(found),
    card: cardPayment(found, accounts[2]!)?.due,
    aside: leftToSpend(found).setAside,
    asked: answer(["What subscriptions do I have?"], found).text.includes("Music"),
  })
  expect(figures(all())).toEqual({ year: [480, 480], pay: [40, "2026-12-15"], saving: 40, card: "2026-12-21", aside: 80, asked: true })
  expect(figures(all("2026-12-08"))).toEqual({ year: [0, 0], pay: [0, undefined], saving: 0, card: undefined, aside: 0, asked: false })
})

describe("pay", () => {
  const pay = (day: number) => occurrences(state([monthly("Pay", day, { kind: "income", autopay: true })], { since: "2026-12-01" }))[0]!

  test("has arrived when someone says so, from the day it is due", () => {
    expect([1, 9, 15].map(pay).map(canArrive)).toEqual([true, true, false])
    expect([1, 9, 15].map(pay).map((item) => canPay(state([]), item))).toEqual([false, false, false])
  })
})

test("a transaction from before the first day makes no bill late", () => {
  const began = state([monthly("Water", 8), monthly("Gym", 7, { from: "2026-12-09" })], { since: "2026-12-01" })
  expect(late(began).map(({ id }) => id)).toEqual(["Water:2026-12"])
  const tea: Transaction = { id: "tea", date: "2026-03-04", description: "Tea", category: "Dining", account: "daily", amount: -3, status: "posted" }
  const after = { ...began, ...withTransactions(began, [tea]) }
  expect(after.since).toBe("2026-03-04")
  expect(late(after).map(({ id }) => id)).toEqual(["Water:2026-12"])
})
