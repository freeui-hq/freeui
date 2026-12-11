import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import type { Category } from "@/lib/categories"
import { cardPayment, creditUsed, interestThisYear, standing } from "@/lib/finance/accounts"
import { accountsOf, canMove, cashOn, netWorthOn, owedOn } from "@/lib/finance/balances"
import { occurrences, upcomingBills } from "@/lib/finance/bills"
import { goalTotals } from "@/lib/finance/goals"
import { monthlySaving } from "@/lib/finance/planning"
import type { Account, Recurring, Transaction } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"

import { aState } from "./a-state"

/* Accounts are told apart by their kind, so anyone's will do: two of one, or none of another. */

const account = (id: string, kind: Account["kind"], opening: number): Account => ({
  id,
  name: `The ${id} one`,
  kind,
  last4: "0000",
  institution: "A bank",
  opening,
})
const entry = (account: string, amount: number, category: Category = "Dining", date = "2026-12-05"): Transaction => ({
  id: `${account}${amount}`,
  date,
  description: category,
  category,
  account,
  amount,
  status: "posted",
})
const transfer = (id: string, account: string, to: string, day: number, amount = 0): Recurring => ({
  id,
  name: id,
  kind: "transfer",
  category: "Transfers",
  account,
  to,
  day,
  amount,
  autopay: true,
})

describe("two savings accounts and two cards", () => {
  const accounts = [
    account("daily", "checking", 1000),
    account("rainy", "savings", 500),
    account("sunny", "savings", 700),
    account("blue", "credit", -100),
    account("green", "credit", 0),
  ]
  const state = aState({
    accounts,
    transactions: [{ ...entry("sunny", 3, "Income"), description: "Interest" }, entry("blue", -20), entry("green", -45)],
    recurring: [
      transfer("to rainy", "daily", "rainy", 1, 50),
      transfer("to sunny", "daily", "sunny", 1, 25),
      { ...transfer("pay blue", "daily", "blue", 20), from: "2026-12-01" },
      { ...transfer("pay green", "daily", "green", 22), from: "2026-12-01" },
    ],
  })
  const [blue, green] = accountsOf(state, "credit") as [Account, Account]

  test("count together", () => {
    expect(cashOn(state)).toBe(2203)
    expect(owedOn(state)).toBe(165)
    expect(netWorthOn(state)).toBe(2038)
    expect(goalTotals(state).savings).toBe(1203)
    expect(monthlySaving(state)).toBe(75)
    expect(standing(state).owed.amount).toBe(165)
  })
  test("and each for itself", () => {
    expect(interestThisYear(state, accounts[2]!)).toBe(3)
    expect(interestThisYear(state, accounts[1]!)).toBe(0)
    expect(creditUsed(state, blue).owed).toBe(120)
    expect(cardPayment(state, blue)).toMatchObject({ due: "2026-12-20", amount: 120 })
    expect(cardPayment(state, green)).toMatchObject({ due: "2026-12-22", amount: 45 })
  })
  test("are told apart by the assistant, and all meant when none is named", () => {
    const ask = (question: string) => answer([question], state).text
    expect(ask("How much is in my savings?")).toContain(`The rainy one holds **${formatMoney(500)}**`)
    expect(ask("How much is in my savings?")).toContain(`The sunny one holds **${formatMoney(703)}**`)
    expect(ask("How much is in the sunny one?")).not.toContain("rainy")
    expect(ask("What do I owe on my cards?")).toContain(formatMoney(120))
    expect(ask("What do I owe on my cards?")).toContain(formatMoney(45))
  })
})

test("money moves between two accounts, from one that holds some", () => {
  const moves = (...kinds: Account["kind"][]) => canMove(aState({ accounts: kinds.map((kind, i) => account(String(i), kind, 100)) }))
  expect([moves("checking", "savings"), moves("credit", "savings"), moves("checking", "checking")]).toEqual([true, true, true])
  expect([moves(), moves("checking"), moves("checking", "brokerage"), moves("credit", "credit")]).toEqual([false, false, false, false])
})

describe("no credit card, no savings and no investments", () => {
  const state = aState({ accounts: [account("daily", "checking", 1000)], transactions: [entry("daily", -20)] })

  test("owes nothing, and has nothing to pay", () => {
    expect(netWorthOn(state)).toBe(980)
    expect(owedOn(state)).toBe(0)
    expect(occurrences(state)).toEqual([])
    expect(upcomingBills(state)).toEqual([])
    expect(goalTotals(state)).toEqual({ savings: 0, saved: 0, unassigned: 0 })
  })
  test("is all the same to the assistant", () => {
    for (const question of [
      "What do I owe on my card?",
      "How much is in my savings?",
      "How much interest have I earned this year?",
      "What bills are coming up?",
      "Can I afford a $400 desk?",
      "pay my card",
      "Move $200 to savings",
    ]) {
      expect(answer([question], state).text, question).not.toMatch(/undefined|null|NaN/)
    }
  })
})
