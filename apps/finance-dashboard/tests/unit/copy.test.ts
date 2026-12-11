import { describe, expect, test } from "vitest"

import { readCopy } from "@/lib/finance/copy"

import { aState } from "./a-state"

/* What "Download everything" in Settings wrote can be read back in, and nothing else can. */

/** Something in every part. */
const state = aState({
  accounts: [
    { id: "daily", name: "Daily", kind: "checking", last4: "1", institution: "A bank", opened: "2020-02-29", opening: -12.5 },
    { id: "rainy", name: "Rainy", kind: "savings", last4: "2", institution: "A bank", opening: 0, rate: 0.04 },
    { id: "stocks", name: "Stocks", kind: "brokerage", last4: "3", institution: "A bank", opening: 0 },
  ],
  transactions: [
    { id: "b", date: "2026-12-08", description: "To savings", category: "Transfers", account: "daily", amount: -5, status: "posted", otherSide: "c" },
    { id: "c", date: "2026-12-08", description: "From daily", category: "Transfers", account: "rainy", amount: 5, status: "posted", otherSide: "b" },
    { id: "a", date: "2026-11-03", description: "Tea", category: "Dining", account: "daily", amount: -3, status: "pending", note: "With Hana." },
  ],
  recurring: [
    { id: "rent", name: "Rent", merchant: "Cedar Lane", kind: "bill", category: "Housing", account: "daily", day: 1, amount: 900, amounts: { "2026-11": 880 }, autopay: true },
    { id: "save", name: "To savings", kind: "transfer", category: "Transfers", account: "daily", to: "rainy", day: 2, amount: 50, autopay: false },
  ],
  limits: { Dining: 80 },
  goals: [{ id: "boat", name: "A boat", target: 900, saved: 5, monthly: 25, by: "2027-06", note: "A small one." }],
  cards: [
    { id: "debit", name: "Debit", last4: "1", holder: "Nina Petrova", expires: "08/29", kind: "debit", account: "daily", frozen: true, lost: true, monthlyLimit: 500, online: true, contactless: true, abroad: false },
  ],
  securities: [{ symbol: "KITE", name: "Kite Labs", assetClass: "stocks", about: "Kites.", watched: true }],
  holdings: [{ symbol: "KITE", account: "stocks", shares: 2.5, cost: 100 }],
  prices: { days: ["2026-12-07", "2026-12-08"], closes: { KITE: [41, 42.5] } },
  read: ["failed:rent:2026-12"],
  devices: [{ id: "here", name: "This browser", lastUsed: "2026-12-09", current: true }],
})

const read = (copy: unknown) => readCopy(JSON.stringify(copy))

describe("a copy", () => {
  test("is read back as it was, whenever it was made", () => {
    expect(read(state)).toEqual({ copy: state })
    expect(read(aState())).toEqual({ copy: aState() })
    expect(read({ ...state, today: "2026-11-30" })).toEqual({ copy: { ...state, today: "2026-11-30" } })
  })
})

describe("what is not a copy is not used", () => {
  test.each([
    ["nothing", ""],
    ["words", "Dear diary,"],
    ["a bank's file", "Date,Description,Amount\n2026-12-08,Tea,-3"],
    ["a list", JSON.stringify(state.transactions)],
    ["a number", "12"],
    ["nothing at all", "null"],
    ["something another app wrote", JSON.stringify({ name: "my-dashboard", version: "1.0.0", accounts: [] })],
  ])("%s", (_, text) => {
    expect(readCopy(text)).toEqual({ problem: "That is not a file you downloaded here." })
  })

  /** The first thing in a list, with something wrong with it. */
  const spoilt = (part: "accounts" | "transactions" | "recurring" | "goals" | "cards" | "holdings", fields: object) => ({
    ...state,
    [part]: state[part].map((each, i) => (i === 0 ? { ...each, ...fields } : each)),
  })
  test.each<[what: string, copy: object, part: string]>([
    ["a part that is missing", { ...state, accounts: undefined }, "accounts"],
    ["a part that is something else", { ...state, transactions: {} }, "transactions"],
    ["an amount that is a word", spoilt("transactions", { amount: "-5" }), "transactions"],
    ["an amount that is not a number", spoilt("accounts", { opening: null }), "accounts"],
    ["a kind there is none of", spoilt("accounts", { kind: "piggy bank" }), "accounts"],
    ["a day there is none of", spoilt("transactions", { date: "2026-02-30" }), "transactions"],
    ["a month that is not one", spoilt("goals", { by: "soon" }), "goals"],
    ["a bill of no kind", spoilt("recurring", { kind: undefined }), "bills"],
    ["a bill on no day", spoilt("recurring", { day: 0 }), "bills"],
    ["a bill on a day and a half", spoilt("recurring", { day: 1.5 }), "bills"],
    ["a limit that is not an amount", { ...state, limits: { Dining: "lots" } }, "budgets"],
    ["a switch that is neither on nor off", spoilt("cards", { frozen: "a little" }), "cards"],
    ["settings without one of the switches", { ...state, preferences: { alerts: {}, twoStep: false } }, "settings"],
    ["someone with no name", { ...state, profile: { email: "nina@example.com" } }, "profile"],
  ])("%s", (_, copy, part) => {
    expect(read(copy)).toEqual({ problem: `There is something wrong with its ${part}, so none of it was used.` })
  })

  test.each<[what: string, copy: object]>([
    ["a transaction of an account that is not there", spoilt("transactions", { account: "gone" })],
    ["a transfer to an account that is not there", { ...state, recurring: [{ ...state.recurring[1], to: "gone" }] }],
    ["shares of something that is not there", spoilt("holdings", { symbol: "GONE" })],
    ["prices for more days than there are", { ...state, prices: { days: ["2026-12-08"], closes: { KITE: [41, 42.5] } } }],
    ["two of the same", { ...state, goals: state.goals, accounts: [...state.accounts, state.accounts[0]] }],
    ["a first day after its last", { ...state, since: "2027-01-01" }],
    ["a first day longer ago than anyone remembers", { ...state, since: "1066-10-14" }],
  ])("%s", (_, copy) => {
    expect(read(copy)).toEqual({ problem: "Its parts do not go together, so none of it was used." })
  })
})
