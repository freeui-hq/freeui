import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import { belongingTo, cardName, investmentGains, standing } from "@/lib/finance/accounts"
import { accountLabels, accountSummary, balanceHistory, balanceOn, netWorthHistory, netWorthOn, openingFor } from "@/lib/finance/balances"
import { allocation, portfolioHistory, positions } from "@/lib/finance/portfolio"
import { furthestBack, withTransactions } from "@/lib/finance/since"
import type { Account, Card, Holding, Recurring, State, Transaction } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"
import { accountHref } from "@/lib/paths"

import { aState } from "./a-state"

/* Accounts that people add themselves, with what they hold the day they add them. */

const TODAY = "2026-12-09"
const account = (id: string, kind: Account["kind"], more: Partial<Account> = {}): Account => ({
  id,
  name: id,
  kind,
  opening: 0,
  ...more,
})
const entry = (account: string, date: string, amount: number): Transaction => ({
  id: `${account}${date}${amount}`,
  date,
  description: "Something",
  category: amount > 0 ? "Income" : "Dining",
  account,
  amount,
  status: "posted",
})

describe("an account that was added today, with $1,000 in it", () => {
  const daily = account("daily", "checking", { opening: 1000, since: TODAY })
  const state = (...transactions: Transaction[]): State =>
    aState({ since: "2026-12-01", accounts: [daily], transactions })
  const holds = (state: State, date?: string) => balanceOn(state, "daily", date)

  test("holds that, and what went through it since", () => {
    expect(holds(state())).toBe(1000)
    expect(holds(state(entry("daily", TODAY, -40)))).toBe(960)
  })
  test("still holds it when something is put in from before, which is in it already", () => {
    const before = state(entry("daily", "2026-12-05", -200), entry("daily", "2026-12-02", 500))
    expect(holds(before)).toBe(1000)
    expect(netWorthOn(before)).toBe(1000)
    // So that is how it came to hold it.
    expect(holds(before, "2026-12-04")).toBe(1200)
    expect(holds(before, "2026-12-01")).toBe(700)
    expect(accountSummary(before, daily).balance).toBe(1000)
  })
  test("is the same on every chart", () => {
    const all = state(entry("daily", TODAY, -40), entry("daily", "2026-12-05", -200), entry("daily", "2026-12-02", 500))
    const history = balanceHistory(all, ["daily"])
    // From the night before the first day, so that even one day is a line.
    expect(history.map(({ value }) => value)).toEqual([700, 700, 1200, 1200, 1200, 1000, 1000, 1000, 1000, 960])
    expect(history[0]!.date).toBe("2026-11-30")
    expect(history.every(({ date, value }) => holds(all, date) === value)).toBe(true)
    expect(netWorthHistory(all)).toEqual(history)
  })
})

describe("saying what an account holds", () => {
  const shares: Holding = { symbol: "KITE", account: "daily", shares: 2, cost: 50 }
  const state = aState({
    accounts: [account("daily", "checking", { opening: 1000 })],
    transactions: [entry("daily", TODAY, -40), entry("daily", "2026-12-02", 500)],
  })
  const saying = (state: State, amount: number) =>
    balanceOn({ ...state, accounts: [{ ...state.accounts[0]!, ...openingFor(state, "daily", amount) }] }, "daily")

  test("makes it hold that, whatever has gone through it", () => {
    expect(balanceOn(state, "daily")).toBe(1460)
    for (const amount of [2000, 0, -35.5]) expect(saying(state, amount)).toBe(amount)
  })
  test("makes it hold that with its investments", () => {
    const prices = { days: ["2026-12-08"], closes: { KITE: [30] } }
    expect(saying({ ...state, holdings: [shares], prices }, 100)).toBe(100)
  })
})

describe("something from before the first day", () => {
  const state = aState({ since: "2026-10-01", accounts: [account("old", "checking", { opening: 10 }), account("new", "savings", { since: TODAY })] })

  const from = (...dates: string[]) => dates.map((date) => entry("old", date, -75))

  test("makes its day the first", () => {
    const within = from("2026-11-01", "2026-10-01")
    expect(withTransactions(state, within)).toEqual({ transactions: within })
    const before = from("2026-11-01", "2026-09-30", "2026-08-02")
    expect(withTransactions(state, before)).toMatchObject({ transactions: before, since: "2026-08-02" })
  })
  test("makes it so until it goes, or is found to be from a later day", () => {
    const after = { ...state, ...withTransactions(state, from("2026-11-01", "2025-08-02")) }
    expect({ ...after, ...withTransactions(after, from("2026-11-01", "2026-09-02")) }.since).toBe("2026-09-02")
    expect({ ...after, ...withTransactions(after, from("2026-11-01")) }.since).toBe("2026-10-01")
    expect({ ...after, ...withTransactions(after, []) }.since).toBe("2026-10-01")
  })
  test("leaves what the accounts hold as it was", () => {
    const after = { ...state, ...withTransactions(state, from("2026-08-02")) }
    expect(after.accounts.map(({ since }) => since)).toEqual(["2026-10-01", TODAY])
    expect(balanceOn(after, "old")).toBe(10)
    expect(balanceOn(after, "old", "2026-08-01")).toBe(85)
    expect(balanceHistory(after, ["old"]).slice(0, 2).map(({ value }) => value)).toEqual([85, 10])
  })
  test("can be from ten years ago, and no earlier", () => {
    expect(furthestBack({ today: "2028-02-29" })).toBe("2018-02-28")
  })
})

describe("investments of which only the worth is known", () => {
  const state = aState({ accounts: [account("daily", "checking", { opening: 200 }), account("later", "brokerage", { opening: 5000 })] })

  test("are a part of what there is", () => {
    const { netWorth, cash, investments } = standing(state)
    expect([netWorth, cash.amount, investments.amount]).toEqual([5200, 200, 5000])
    expect(cash.share + investments.share).toBe(1)
  })
  test("are known to the assistant", () => {
    const { text } = answer(["How are my investments doing?"], state)
    expect(text).toContain(formatMoney(5000))
    expect(text).not.toContain("do not own any")
  })
})

describe("investments of which some are known", () => {
  const prices = { days: ["2026-12-07", "2026-12-08"], closes: { KITE: [40, 42] } }
  const kite = { symbol: "KITE", name: "Kite Labs", assetClass: "stocks", about: "Kites.", watched: false } as const
  const state = aState({
    accounts: [account("shares", "brokerage", { opening: 60 }), account("later", "brokerage", { opening: 5000 })],
    securities: [kite],
    holdings: [
      { symbol: "KITE", account: "shares", shares: 10, cost: 300 },
      { symbol: "KITE", account: "later", shares: 2, cost: 100 },
    ],
    prices,
  })

  test("come to one figure, with all of them in it", () => {
    expect(standing(state).investments.amount).toBe(5564)
    expect(portfolioHistory(state)).toEqual([
      { date: "2026-12-07", value: 5540 },
      { date: "2026-12-08", value: 5564 },
    ])
    expect(allocation(state).map(({ label, value }) => [label, value])).toEqual([["Stocks", 504], ["Bonds", 0], ["Real estate", 0], ["Other", 5060]])
    expect(answer(["How are my investments doing?"], state).text).toContain(formatMoney(5564))
  })
  test("are one position however many accounts they are in, and each account has its own", () => {
    expect(positions(state)).toMatchObject([{ shares: 12, value: 504, cost: 400, gain: 104 }])
    expect(positions(state, "later")).toMatchObject([{ shares: 2, value: 84, cost: 100, gain: -16 }])
    expect(investmentGains(state, state.accounts[1]!)).toMatchObject({ cost: 100, total: { amount: -16 } })
  })
})

test("two accounts of one name are numbered, where a name is all there is room for", () => {
  const named = (id: string, name: string) => account(id, "checking", { name })
  const state = aState({ accounts: [named("a", "Checking"), named("b", "Savings"), named("c", "Checking")] })
  expect([...accountLabels(state)]).toEqual([["a", "Checking 1"], ["b", "Savings"], ["c", "Checking 2"]])
})

describe("what goes with an account", () => {
  const monthly = (id: string, account: string, to?: string) =>
    ({ id, name: id, category: "Bills", account, day: 1, amount: 5, autopay: true, ...(to ? { kind: "transfer", to } : { kind: "bill" }) }) as Recurring
  const state = aState({
    accounts: [account("daily", "checking"), account("rainy", "savings")],
    transactions: [entry("rainy", TODAY, 5), entry("daily", TODAY, -5)],
    recurring: [monthly("rent", "daily"), monthly("save", "daily", "rainy"), monthly("fee", "rainy")],
    cards: [{ id: "debit", account: "daily" } as Card],
    holdings: [{ symbol: "KITE", account: "rainy", shares: 1, cost: 1 }],
  })
  const goes = (id: string) => {
    const { transactions, recurring, cards, holdings } = belongingTo(state, id)
    return [transactions.length, recurring.map(({ id }) => id), cards.length, holdings.length]
  }

  test("is what went through it, what comes out of it or into it, its cards and what is in it", () => {
    expect(goes("daily")).toEqual([1, ["rent", "save"], 1, 0])
    expect(goes("rainy")).toEqual([1, ["save", "fee"], 0, 1])
  })
})

test("a card is called after its account, and a card only once", () => {
  expect(cardName("Everyday checking")).toBe("Everyday checking card")
  expect(cardName("Blue Card")).toBe("Blue Card")
})

test("every account has a page, and one that was added says which it is in its address", () => {
  expect(accountHref("savings")).toBe("/accounts/savings")
  expect(accountHref("added-1x2y")).toBe("/accounts/added?id=added-1x2y")
})
