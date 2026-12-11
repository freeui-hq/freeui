import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import { cardPayment, creditUsed, standing } from "@/lib/finance/accounts"
import { attention } from "@/lib/finance/attention"
import { accountSummaries, netWorthOn, owedOn } from "@/lib/finance/balances"
import { occurrences, upcomingBills } from "@/lib/finance/bills"
import { billTotals, leftToSpend } from "@/lib/finance/planning"
import type { Account, Recurring, Transaction } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"

import { aState } from "./a-state"

/* A balance that passes zero is not its opposite: an account can be overdrawn, and a card in credit. */

const account = (id: string, kind: Account["kind"], opening: number): Account => ({
  id,
  name: `The ${id} one`,
  kind,
  last4: "0000",
  institution: "A bank",
  opening,
  ...(kind === "credit" ? { limit: 8000 } : {}),
})
const entry = (account: string, amount: number, some: Partial<Transaction> = {}): Transaction => ({
  id: `${account}${amount}`,
  date: "2026-12-05",
  description: "Something",
  category: amount > 0 ? "Transfers" : "Shopping",
  account,
  amount,
  status: "posted",
  ...some,
})
const payment: Recurring = {
  id: "pay",
  name: "Card payment",
  kind: "transfer",
  category: "Transfers",
  account: "daily",
  to: "blue",
  day: 20,
  amount: 0,
  autopay: true,
}
const ask = (question: string, state: Parameters<typeof answer>[1]) => answer([question], state).text

describe("an account that is overdrawn", () => {
  const accounts = [account("daily", "checking", 100), account("rainy", "savings", 500)]
  const state = aState({ accounts, transactions: [entry("daily", -300)] })

  test("holds less than nothing", () => {
    expect(accountSummaries(state).map(({ balance }) => balance)).toEqual([-200, 500])
    expect(standing(state)).toMatchObject({ netWorth: 300, cash: { amount: 300 } })
  })
  test("is the first thing that needs attention", () => {
    expect(attention(state)[0]).toMatchObject({ kind: "overdrawn", account: { id: "daily" }, amount: 200 })
    expect(attention({ ...state, transactions: [entry("daily", -100)] }).map(({ kind }) => kind)).not.toContain("overdrawn")
  })
  test("is said to be", () => {
    expect(ask("How much is in my checking?", state)).toContain(`is overdrawn by **${formatMoney(200)}**`)
    expect(ask("How much was in my checking yesterday?", state)).toContain(`was overdrawn by **${formatMoney(200)}**`)
    expect(ask("How am I doing?", state)).toContain(`is overdrawn by **${formatMoney(200)}**`)
  })
  test("is no part of what there is, when it is all there is", () => {
    const { netWorth, cash, investments } = standing(aState({ accounts: [account("daily", "checking", -50)] }))
    expect([netWorth, cash, investments.share]).toEqual([-50, { amount: -50, share: 0 }, 0])
  })
})

describe("a card that is in credit", () => {
  const accounts = [account("daily", "checking", 1000), account("blue", "credit", -500)]
  const state = aState({ accounts, recurring: [payment], limits: { Shopping: 400 }, transactions: [entry("blue", 656)] })
  const blue = accounts[1]!

  test("owes nothing, and uses none of its limit", () => {
    expect(owedOn(state)).toBe(0)
    expect(creditUsed(state, blue)).toEqual({ owed: 0, credit: 156, limit: 8000, left: 8000, used: 0 })
    expect(netWorthOn(state)).toBe(1156)
    const { cash, owed, credit, netWorth } = standing(state)
    expect([cash.amount, owed.amount, credit.amount, netWorth]).toEqual([1000, 0, 156, 1156])
  })
  test("has nothing to pay yet", () => {
    expect(occurrences(state)).toMatchObject([{ due: "2026-12-20", amount: 0 }])
    expect(upcomingBills(state)).toEqual([])
    expect(cardPayment(state, blue)).toMatchObject({ due: "2026-12-20", amount: 0 })
    expect(billTotals(state).toPay).toMatchObject({ bills: [], amount: 0 })
    expect(leftToSpend(state)).toMatchObject({ setAside: 0, left: 400 })
  })
  test("is said to be", () => {
    expect(ask("What do I owe on my card?", state)).toContain(`owes nothing, and is **${formatMoney(156)}** in credit`)
    expect(ask("What did I owe on my card yesterday?", state)).toContain(`was **${formatMoney(156)}** in credit`)
  })
  test("does not pay what another card owes", () => {
    const two = { ...state, accounts: [...accounts, account("green", "credit", -40)] }
    expect(owedOn(two)).toBe(40)
    expect(netWorthOn(two)).toBe(1116)
  })
})

describe("a card that was paid", () => {
  const accounts = [account("daily", "checking", 3000), account("blue", "credit", -1115.45)]
  const pays = (amount: number, date: string, settles?: string) => [
    entry("daily", -amount, { id: `out${amount}`, date, category: "Transfers", ...(settles ? { settles } : {}) }),
    entry("blue", amount, { id: `in${amount}`, date }),
  ]
  const state = (...transactions: Transaction[]) => aState({ accounts, recurring: [payment], transactions: transactions.reverse() })
  const paid = (found: ReturnType<typeof aState>) => occurrences(found).map(({ status, amount }) => [status, amount])

  test("twice in a month has been paid all of it", () => {
    const twice = state(
      ...pays(1115.45, "2026-12-03", "pay:2026-12"),
      entry("blue", -50, { date: "2026-12-04" }),
      ...pays(50, "2026-12-06", "pay:2026-12")
    )
    expect(paid(twice)).toEqual([["paid", 1165.45]])
  })
  test("in two parts has been paid both", () => {
    expect(paid(state(...pays(500, "2026-12-03")))).toEqual([["scheduled", 615.45]])
    const both = state(...pays(500, "2026-12-03"), ...pays(615.45, "2026-12-06", "pay:2026-12"))
    expect(paid(both)).toEqual([["paid", 1115.45]])
  })
  test("by someone who only wrote down where it came from is still paid", () => {
    expect(paid(state(pays(1115.45, "2026-12-03", "pay:2026-12")[0]!))).toEqual([["paid", 1115.45]])
  })
})
