import { describe, expect, test } from "vitest"

import { answer, starters } from "@/lib/assistant/answer"
import { SPENDING } from "@/lib/categories"
import * as accounts from "@/lib/finance/accounts"
import { attention, notices } from "@/lib/finance/attention"
import * as balances from "@/lib/finance/balances"
import { late, nextPay, occurrences, upcomingBills, yearlyCost } from "@/lib/finance/bills"
import { goalTotals } from "@/lib/finance/goals"
import * as investments from "@/lib/finance/investments"
import { paidSince } from "@/lib/finance/payments"
import * as planning from "@/lib/finance/planning"
import * as portfolio from "@/lib/finance/portfolio"
import { portfolioMoves, pricesOver, ranked } from "@/lib/finance/prices"
import * as reports from "@/lib/finance/reports"
import { budgetsFor, cashFlow, spendingByCategory } from "@/lib/finance/spending"
import { layStreams } from "@/lib/finance/streams"
import type { Account, Security, State } from "@/lib/finance/types"

import { aState } from "./a-state"

/* Someone who has only just begun has nothing to show, and every page still has to say something true. */

const checking: Account = { id: "c", name: "Checking", kind: "checking", last4: "1", institution: "A bank", opening: 120 }
const savings: Account = { ...checking, id: "s", name: "Savings", kind: "savings", opening: 0 }
const card: Account = { ...checking, id: "v", name: "Card", kind: "credit", opening: 0, limit: 500 }
const stocks: Account = { ...checking, id: "b", name: "Stocks", kind: "brokerage", opening: 0 }
const kite: Security = { symbol: "KITE", name: "Kite Labs", assetClass: "stocks", about: "Kites.", watched: true }

const bill = { name: "Rent", kind: "bill", category: "Housing", account: "c", amount: 90, autopay: true } as const
const aYear = aState({
  since: "2025-12-10",
  accounts: [{ ...checking, opening: 3000 }, savings, card],
  recurring: [
    { ...bill, id: "rent", day: 31 },
    { ...bill, id: "music", kind: "subscription", category: "Subscriptions", account: "v", day: 5, amount: 9 },
    { ...bill, id: "save", kind: "transfer", category: "Transfers", to: "s", day: 2, amount: 20 },
    { ...bill, id: "card", kind: "transfer", category: "Transfers", to: "v", day: 20, amount: 0 },
  ],
})

const STATES: [name: string, state: State][] = [
  ["nothing at all", aState({ since: "2026-12-09" })],
  ["accounts opened today", aState({ since: "2026-12-09", accounts: [checking, savings, card, stocks], securities: [kite] })],
  ["a year in which nothing happened", aState({ since: "2025-12-01", accounts: [checking] })],
  ["the first of a month", aState({ today: "2026-12-01", since: "2026-12-01", accounts: [checking] })],
  ["a year in which only the bills were paid", { ...aYear, transactions: paidSince(aYear, aYear.since).toReversed() }],
]

/** Everything that is worked out from a state. */
const everything = (state: State) => {
  const month = state.today.slice(0, 7)
  const periods = [reports.monthSoFar(state), ...[1, 3, 6, 12].map((count) => reports.lastMonths(state, count))]
  return {
    net: [balances.cashOn(state), balances.owedOn(state), balances.netWorthOn(state), balances.netWorthHistory(state)],
    accounts: state.accounts.map((account) => [
      balances.accountSummary(state, account),
      accounts.historyOf(state, account),
      accounts.moved(state, account),
      accounts.creditUsed(state, account),
      accounts.cardPayment(state, account),
      accounts.interestThisYear(state, account),
    ]),
    standing: [accounts.standing(state), state.accounts.map((account) => accounts.investmentGains(state, account))],
    attention: [attention(state), notices(state)],
    bills: [occurrences(state), upcomingBills(state), late(state), nextPay(state), yearlyCost(state, "bill"), planning.billTotals(state)],
    budgets: [
      planning.leftToSpend(state),
      planning.budgetTotal(state, "2026-11"),
      planning.monthGone(state),
      planning.monthlyPay(state),
      planning.monthlySaving(state),
      budgetsFor(state, month),
      SPENDING.map((category) => [planning.spendingUpTo(state, category, month), planning.usualSpending(state, category)]),
    ],
    goals: [goalTotals(state), planning.monthlyAsked(state.goals)],
    investments: [
      portfolio.positions(state),
      portfolio.allocation(state),
      investments.watchlist(state),
      portfolio.portfolioHistory(state),
      portfolioMoves(state),
      ranked(state, "dayChange"),
      state.securities.map(({ symbol }) => pricesOver(state, symbol, "1Y")),
    ],
    spending: [cashFlow(state), spendingByCategory(state), reports.yearOfDays(state)],
    reports: periods.map((period) => {
      const { sources, uses } = reports.flowsIn(state.transactions, period)
      return [
        reports.totalsIn(state.transactions, period),
        layStreams(sources, uses, { width: 9, height: 9, clear: 0, meet: 3, sources: { room: 1, gap: 1 }, uses: { room: 1, gap: 1 } }),
        reports.trends(state, period),
        reports.keptByMonth(state.transactions, period),
        reports.quietDays(state.transactions, period),
        reports.places(state.transactions, period),
        reports.reportCsv(state.transactions, period),
      ]
    }),
  }
}

const QUESTIONS = [
  ...starters(aState()),
  "How am I doing?",
  "How are my investments doing?",
  "How is Kite doing?",
  "Should I sell Kite?",
  "What's my net worth?",
  "How much money do I have?",
  "How much is in my savings?",
  "What do I owe on my card?",
  "Is my debit card frozen?",
  "When do I get paid?",
  "What's my salary?",
  "How much did I earn this year?",
  "What subscriptions do I have?",
  "How much are my bills a month?",
  "Is anything overdue?",
  "When is my rent due?",
  "How much did I spend last month?",
  "Where does my money go?",
  "Is my spending going up?",
  "What was my most expensive month?",
  "How much do I spend on groceries a month?",
  "Am I spending more than usual?",
  "Why was last month so expensive?",
  "What was my biggest purchase this year?",
  "Which shops do I spend the most at?",
  "How often do I eat out?",
  "What was my last purchase?",
  "What is still pending?",
  "How much did I save last month?",
  "What's my savings rate?",
  "which month did I save the most",
  "How much interest have I earned this year?",
  "Am I over budget?",
  "can I afford $50 a month for a class?",
  "Can I afford a $30,000 car?",
  "what's my biggest bill",
  "how much of my spending is groceries",
]

describe.each(STATES)("%s", (_, state) => {
  test("comes to figures", () => {
    const wrong: string[] = []
    const look = (value: unknown, path: string) => {
      if (typeof value === "number" && !Number.isFinite(value)) wrong.push(`${path} is ${value}`)
      if (typeof value === "string" && /NaN|undefined|Infinity|Invalid/.test(value)) wrong.push(`${path} is ${value}`)
      if (value && typeof value === "object") for (const [key, each] of Object.entries(value)) look(each, `${path}.${key}`)
    }
    look(everything(state), "state")
    expect(wrong).toEqual([])
  })

  test("wants nothing doing, and has no news", () => {
    expect(attention(state)).toEqual([])
    expect(notices(state)).toEqual([])
    expect(late(state)).toEqual([])
    expect(upcomingBills(state).filter(({ status }) => status !== "scheduled")).toEqual([])
  })

  test.each(QUESTIONS)("%s", (question) => {
    const { text, next } = answer([question], state)
    expect(text).not.toMatch(/NaN|undefined|null|Infinity|\$-|-\$|\*\*\*\*|: \.|  /)
    expect(next.length).toBeGreaterThan(0)
  })
})

test("nobody who has no budget is over it", () => {
  const lunch = { id: "l", date: "2026-12-09", description: "Lunch", category: "Dining", account: "c", amount: -12, status: "posted" } as const
  expect(answer(["How am I doing?"], aState({ accounts: [checking], transactions: [lunch] })).text).not.toMatch(/planned|left to spend/)
})

test("a payment is not late when it was due before anyone was looking", () => {
  const rent = { id: "rent", name: "Rent", kind: "bill", category: "Housing", account: "c", day: 1, amount: 900, autopay: true } as const
  expect(attention(aState({ since: "2026-12-09", accounts: [checking], recurring: [rent] }))).toEqual([])
  expect(attention(aState({ since: "2026-12-01", accounts: [checking], recurring: [rent] }))).toHaveLength(1)
})
