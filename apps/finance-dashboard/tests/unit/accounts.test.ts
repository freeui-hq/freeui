import { describe, expect, test } from "vitest"

import {
  byDay,
  cardPayment,
  chargesOn,
  creditUsed,
  historyOf,
  interestThisYear,
  investmentGains,
  lastMonths,
  moved,
  standing,
} from "@/lib/finance/accounts"
import { accountOf, accountSummary, balanceHistory, balanceOn } from "@/lib/finance/balances"
import { weekdayOf } from "@/lib/finance/dates"
import { sample } from "@/lib/finance/sample"
import { costOf, inMonth, spentIn } from "@/lib/finance/spending"
import type { Account, Card, Transaction } from "@/lib/finance/types"
import { curve, plot } from "@/lib/finance/waterline"
import { ago, dayName } from "@/lib/format"

import { aState } from "./a-state"

const { transactions } = sample
const [credit, debit] = sample.cards as [Card, Card]
const [checking, savings, card] = ["checking", "savings", "card"].map((id) => accountOf(sample, id)) as [Account, Account, Account]

/** The ledger with one more transaction in it, today's. */
const and = (more: Partial<Transaction>): Transaction[] => [
  { id: "new", date: sample.today, description: "New", category: "Shopping", account: "card", amount: -1, status: "posted", ...more },
  ...transactions,
]

describe("standing", () => {
  test("its parts make net worth", () => {
    const { netWorth, cash, investments, owed } = standing(sample)
    expect(cash.amount).toBe(35254.86)
    expect(investments.amount).toBe(43369.23)
    expect(owed.amount).toBe(1115.45)
    expect(netWorth).toBe(77508.64)
    expect(cash.amount + investments.amount - owed.amount).toBeCloseTo(netWorth, 2)
  })
  test("what you have is all of it, and what you owe is weighed against it", () => {
    const { cash, investments, owed } = standing(sample)
    expect(cash.share + investments.share).toBeCloseTo(1, 6)
    expect(owed.share).toBeCloseTo(1115.45 / 78624.09, 6)
  })
  test("a month ago is the same day of the last one", () => {
    expect(standing(sample).before).toBe(76421.12)
  })
})

describe("an account's history", () => {
  test("a card's is what it owed, above zero", () => {
    const history = historyOf(sample, card)
    expect(history.at(-1)).toEqual({ date: sample.today, value: 1115.45 })
    expect(Math.min(...history.map((point) => point.value))).toBeGreaterThanOrEqual(0)
  })
  test("any other's is its balance", () => {
    expect(historyOf(sample, savings)).toEqual(balanceHistory(sample, ["savings"]))
    expect(historyOf(sample, savings).at(-1)!.value).toBe(balanceOn(sample, "savings"))
  })
  test("the last months begin on the same day and end today", () => {
    const points = lastMonths(balanceHistory(sample, ["checking"]), 1)
    expect(points[0]!.date).toBe("2026-11-09")
    expect(points.at(-1)!.date).toBe(sample.today)
    expect(points).toHaveLength(31)
  })
  test("a long stretch keeps its two ends, and the ends of weeks between", () => {
    const points = lastMonths(balanceHistory(sample, ["checking"]), 12)
    expect(points[0]!.date).toBe("2025-12-09")
    expect(points.at(-1)!.date).toBe(sample.today)
    expect(points.slice(1, -1).every((point) => weekdayOf(point.date) === 5)).toBe(true)
    expect(points).toHaveLength(54)
  })
})

describe("the line of it", () => {
  const points = plot([400, 900, 880, 200, 210, 600], 100, 10, 60)

  test("is at the top where there was the most, and at the bottom where there was the least", () => {
    expect([points[1]!.y, points[3]!.y]).toEqual([10, 60])
  })
  test("goes no further up or down between two days than on them", () => {
    const bends = curve(points).split("C").slice(1)
    expect(bends).toHaveLength(5)
    bends.forEach((bend, i) => {
      const [from, to] = [points[i]!.y, points[i + 1]!.y]
      for (const pair of bend.split(" ")) {
        const y = Number(pair.split(",")[1])
        expect(y).toBeGreaterThanOrEqual(Math.min(from, to))
        expect(y).toBeLessThanOrEqual(Math.max(from, to))
      }
    })
  })
})

describe("a month of an account", () => {
  test("transfers count, both ways", () => {
    // Pay in; rent, power and the transfer to savings out.
    expect(moved(sample, checking)).toEqual({ in: 2650, out: 3446.4 })
    expect(moved(sample, savings)).toEqual({ in: 1200, out: 0 })
  })
  test("another month is asked for by name", () => {
    expect(moved(sample, checking, "2026-11")).toEqual({ in: 5300, out: 5672.64 })
  })
  test("a refund on the card is less spent, not money in", () => {
    // November's refund was $148. The payment was $1,957.52.
    const november = moved(sample, card, "2026-11")
    expect(november).toEqual({ in: 1957.52, out: 2123.18 })
    expect(november.out).toBe(costOf(inMonth(chargesOn(transactions, credit), "2026-11")))
  })
  test("interest is this year's alone", () => {
    const months = [41.47, 45.82, 50.18, 54.56, 58.95, 63.35, 67.77, 72.21, 76.66, 81.13, 85.62]
    expect(interestThisYear(sample, savings)).toBeCloseTo(months.reduce((total, month) => total + month, 0), 2)
  })
})

describe("the credit card", () => {
  test("what it owes is a part of its limit", () => {
    expect(creditUsed(sample, card)).toMatchObject({ owed: 1115.45, limit: 8000, left: 6884.55 })
    expect(creditUsed(sample, card).used).toBeCloseTo(0.1394, 4)
  })
  test("has changed by what it owes, not by what is in it", () => {
    const blue: Account = { id: "blue", name: "Blue", kind: "credit", opening: -100 }
    const state = aState({ accounts: [blue], transactions: [and({ account: "blue", amount: -50 })[0]!] })
    expect(accountSummary(state, blue)).toMatchObject({ balance: -150, change: 0.5 })
  })
  test("one that is overpaid uses none of it", () => {
    expect(creditUsed({ ...sample, transactions: and({ amount: 1200 }) }, card)).toMatchObject({ owed: 0, credit: 84.55, used: 0, left: 8000 })
  })
  test("its payment is what it owes, on the 20th", () => {
    expect(cardPayment(sample, card)).toMatchObject({ status: "scheduled", due: "2026-12-20", amount: 1115.45, next: "2027-01-20" })
  })
  test("a payment made is the one that was made, whatever is owed since", () => {
    const paid = and({ account: "checking", amount: -1115.45, settles: "card:2026-12" })
    expect(cardPayment({ ...sample, transactions: paid }, card)).toMatchObject({ status: "paid", amount: 1115.45, next: "2027-01-20" })
  })
})

test("investments gain since the month began, and since they were bought", () => {
  const { cost, month, total } = investmentGains(sample, sample.accounts.find(({ kind }) => kind === "brokerage")!)
  expect(cost).toBe(38890)
  expect(month).toEqual({ amount: -100.48, change: expect.closeTo(-0.0023, 4) as number })
  expect(total).toEqual({ amount: 4479.23, change: expect.closeTo(0.1152, 4) as number })
})

describe("what a card has bought", () => {
  test("pay and transfers are not bought", () => {
    const categories = new Set([...chargesOn(transactions, credit), ...chargesOn(transactions, debit)].map((t) => t.category))
    expect(categories).not.toContain("Transfers")
    expect(categories).not.toContain("Income")
  })
  test("the two cards' months add up to the month's spending", () => {
    const spent = (each: Card) => costOf(inMonth(chargesOn(transactions, each), "2026-12"))
    expect(spent(credit)).toBe(269.67)
    expect(spent(debit)).toBe(2246.4)
    expect(spent(credit) + spent(debit)).toBeCloseTo(spentIn(transactions, "2026-12"), 2)
  })
})

describe("days", () => {
  test("transactions of a day stay together, in order", () => {
    const recent = transactions.filter((t) => t.account === "card").slice(0, 15)
    const days = byDay(recent)
    expect(days.map((day) => day.date)).toEqual([...new Set(recent.map((t) => t.date))])
    expect(days.flatMap((day) => day.transactions)).toEqual(recent)
    expect(days[0]).toMatchObject({ date: sample.today, transactions: [{ description: "Fieldstone Market" }, { description: "Lantern Coffee" }] })
  })
  test("a day's name is what people call it", () => {
    expect(dayName("2026-12-09", sample.today)).toBe("Today")
    expect(dayName("2026-12-08", sample.today)).toBe("Yesterday")
    expect(dayName("2026-12-05", sample.today)).toBe("Saturday, December 5")
    expect(dayName("2025-12-12", sample.today)).toBe("Friday, December 12, 2025")
  })
  test("a day that has gone is as long ago as it was, for a week", () => {
    const days = ["2026-12-09", "2026-12-08", "2026-12-07", "2026-12-03", "2026-12-02"].map((date) => ago(date, sample.today))
    expect(days).toEqual(["Today", "Yesterday", "2 days ago", "6 days ago", "Dec 2"])
  })
})
