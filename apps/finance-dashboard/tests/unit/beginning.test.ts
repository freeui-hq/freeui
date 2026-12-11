import { describe, expect, test } from "vitest"

import { answer, starters } from "@/lib/assistant/answer"
import { attention } from "@/lib/finance/attention"
import { accountSummary } from "@/lib/finance/balances"
import { usualSpending } from "@/lib/finance/planning"
import { monthBehind, spendingByCategory } from "@/lib/finance/spending"
import { stillToAdd } from "@/lib/finance/steps"
import type { Account, Recurring, State, Transaction } from "@/lib/finance/types"
import { formatRise, inThePast } from "@/lib/format"

import { aState } from "./a-state"

/* What the app says to someone who has only begun with it, which is that and no more. */

const daily: Account = { id: "daily", name: "Daily", kind: "checking", opening: 900 }
const bought = (date: string, category: Transaction["category"], amount: number): Transaction => ({
  id: `${date} ${category}`,
  date,
  description: "A shop",
  category,
  account: "daily",
  amount: -amount,
  status: "posted",
})
const monthly = (kind: "bill" | "subscription" | "income"): Recurring => ({
  id: kind,
  name: kind,
  kind,
  category: "Bills",
  account: "daily",
  day: 12,
  amount: 30,
  autopay: false,
})
const state = (some: Partial<State> = {}) => aState({ since: "2026-12-09", accounts: [daily], ...some })

describe("what comes next", () => {
  test("is everything there is none of yet, and nothing once there is", () => {
    expect(stillToAdd(state())).toEqual(["pay", "bills", "spending", "budget", "goal"])
    expect(stillToAdd(state({ recurring: [monthly("income")], limits: { Dining: 90 } }))).toEqual(["bills", "spending", "goal"])
    expect(stillToAdd(state({ recurring: [monthly("subscription")] }))).not.toContain("bills")
    const all = { recurring: [monthly("income"), monthly("bill")], transactions: [bought("2026-12-09", "Dining", 12)] }
    const goals = [{ id: "boat", name: "A boat", target: 900, saved: 0, monthly: 0 }]
    expect(stillToAdd(state({ ...all, limits: { Dining: 90 }, goals }))).toEqual([])
  })
})

describe("spending in the first month", () => {
  const some = [bought("2026-12-09", "Dining", 12), bought("2026-12-08", "Groceries", 46)]

  test("is this month's, until there has been another", () => {
    const [first, second] = [state({ transactions: some }), state({ transactions: [...some, bought("2026-11-30", "Dining", 8)] })]
    expect([monthBehind(first), monthBehind(second)]).toEqual(["2026-12", "2026-11"])
    expect(starters(first)[0]).toBe("How much was dining in December?")
    expect(starters(second)[0]).toBe("How much was dining in November?")
  })
  test("is not new against a month nobody knows anything of", () => {
    expect(spendingByCategory(state({ transactions: some }), "2026-12")).toEqual([
      { id: "groceries", label: "Groceries", amount: 46 },
      { id: "dining", label: "Dining", amount: 12 },
    ])
    const before = [...some, bought("2026-11-30", "Dining", 8)]
    expect(spendingByCategory(state({ since: "2026-11-01", transactions: before }), "2026-12")).toMatchObject([
      { label: "Groceries", amount: 46, previous: 0 },
      { label: "Dining", amount: 12, previous: 8 },
    ])
    // Nor against half a month.
    expect(spendingByCategory(state({ since: "2026-11-20", transactions: before }), "2026-12")[0]).not.toHaveProperty("previous")
  })
  test("averages out over the whole months there have been, and the last six of many", () => {
    const lunches = [bought("2026-11-30", "Dining", 90), bought("2026-10-30", "Dining", 30)]
    const average = (since: string) => usualSpending(state({ since, transactions: lunches }), "Dining")
    expect(["2026-12-01", "2026-11-20", "2026-10-20", "2026-10-01", "2025-10-01"].map(average)).toEqual([0, 0, 90, 60, 20])
  })
})

test("a change is since the first day, when that is nearer than what was asked for", () => {
  const past = (since: string, months: number) => inThePast({ today: "2026-12-09", since }, months)
  expect([past("2026-12-09", 6), past("2026-12-01", 1), past("2026-11-09", 1)]).toEqual(["today", "since Dec 1", "in the past month"])
  expect([past("2026-11-09", 3), past("2025-12-01", 6), past("2025-12-01", 12)]).toEqual([
    "since Nov 9",
    "in the past 6 months",
    "in the past year",
  ])
})

test("a rise has no percentage from nothing, or across it", () => {
  expect([formatRise(2400, 2500), formatRise(2400, 2400), formatRise(0, 1900), formatRise(-20, 300), formatRise(-200, -300)]).toEqual([
    "+$100.00 (+4.2%)",
    "$0.00 (0.0%)",
    "+$1,900.00",
    "+$320.00",
    "−$100.00 (−50.0%)",
  ])
})

test("an account has changed in a month once there is a month of it", () => {
  function change(of: Partial<Account>, some: Partial<State> = {}) {
    const account = { ...daily, ...of }
    return accountSummary(state({ accounts: [account], transactions: [bought("2026-12-08", "Dining", 90)], ...some }), account).change
  }
  // Begun today, begun long ago, and added today to what was begun long ago.
  expect(change({})).toBeNull()
  expect(change({}, { since: "2026-11-01" })).toBe(-0.1)
  expect(change({ since: "2026-12-09" }, { since: "2026-11-01" })).toBeNull()
  // A file from the bank says what was in it before it was added.
  const lunch = [bought("2026-12-08", "Dining", 100), bought("2026-10-30", "Dining", 20)]
  expect(change({ since: "2026-12-09" }, { since: "2026-10-30", transactions: lunch })).toBe(-0.1)
  expect(change({ opening: 0 }, { since: "2026-11-01" })).toBeNull()
})

describe("the assistant", () => {
  const says = (some: Partial<State>, question: string) => answer([question], state(some)).text.replaceAll("**", "")
  const NO_FURTHER = "Your transactions start on Dec 9, 2026, so I cannot see that far back."
  const NO_MONTH = "Your transactions start on Dec 9, 2026, so there is no whole month to go by yet."
  const boat = { id: "boat", name: "A boat", target: 900, saved: 0, monthly: 50 }

  test.each([
    ["What's my net worth?", "Your net worth is $888.00, down $12.00 (1%) today."],
    ["How am I doing?", "Your net worth is $888.00, down 1.3% today. Nothing needs you right now."],
    ["What was my net worth in June?", NO_FURTHER],
    ["How much was in checking last month?", NO_FURTHER],
    ["How much money do I have?", "You have $888.00 in cash."],
    ["How much is in my savings?", "You have no savings account here. You have $888.00 in cash."],
    ["What do I owe?", "You have no credit card here. You have $888.00 in cash."],
    ["Where does my money go?", "Of the $12.00 you have spent so far this month, $12.00 (100%) went on dining."],
    ["Groceries or dining?", "You have spent more on dining so far this month: $12.00, against $0.00 on groceries."],
    ["Groceries or travel?", "You have spent as much on groceries as on travel so far this month: $0.00."],
    ["Am I spending more than usual?", NO_MONTH],
    ["Is my spending going up?", NO_MONTH],
    ["Can I afford $30 a month for a class?", NO_MONTH],
    ["How are my goals doing?", "A boat has $0.00 of $900.00, with $900.00 to go. At $50.00 a month it gets there in June 2028."],
    ["What bills are coming up?", "You have one payment to make in the next 30 days: Bill, $30.00. It comes out of checking, which holds $888.00: enough, with $858.00 to spare."],
  ])("asked “%s” on the first day, says what is known", (question, text) => {
    const begun = { transactions: [bought("2026-12-09", "Dining", 12)], goals: [boat], recurring: [monthly("bill")] }
    expect(says(begun, question)).toBe(text)
  })

  test("goes by as many months as there have been", () => {
    const transactions = [bought("2026-11-30", "Dining", 90), bought("2026-10-30", "Dining", 30)]
    const [two, one] = [{ since: "2026-09-20", transactions }, { since: "2026-10-20", transactions }]
    expect(says(two, "Is my spending going up?")).toBe("You spent the most in November, $90.00, and the least in October, $30.00.")
    expect(says(one, "Is my spending going up?")).toMatch(/^Less than usual: \$0.00 so far this month/)
    expect(says(two, "How much do I usually spend in a month?")).toMatch(/^You spend about \$60.00 a month, going by the last 2 months./)
    expect(says(one, "How much do I usually spend in a month?")).toBe("You spend about $90.00 a month, going by November.")
  })

  test("says what someone without a checking account does not have", () => {
    const pot: Account = { id: "pot", name: "Pot", kind: "savings", opening: 900 }
    expect(says({ accounts: [pot] }, "Can I afford a $400 desk?")).toBe("You have no checking account here to pay it from.")
    expect(says({ accounts: [pot] }, "How much interest have I earned this year?")).toBe("Your savings have earned $0.00 in interest this year.")
  })

  test("leads to the page of an account that was added", () => {
    const added = { accounts: [{ ...daily, id: "added-1" }], transactions: [{ ...bought("2026-12-09", "Dining", 12), account: "added-1" }] }
    const links = ["How much is in checking?", "How much did I spend from checking?"].map((question) => answer([question], state(added)).link)
    expect(links).toEqual([1, 2].map(() => ({ label: "Daily", href: "/accounts/added?id=added-1" })))
    expect(answer(["How do I add an account?"], state(added)).link).toEqual({ label: "Accounts", href: "/accounts" })
  })
})

test("savings want a goal once there are any goals", () => {
  const rainy: Account = { id: "rainy", name: "Rainy", kind: "savings", opening: 1200 }
  const goal = { id: "boat", name: "A boat", target: 900, saved: 0, monthly: 0 }
  const kinds = (goals: State["goals"]) => attention(state({ accounts: [rainy], goals })).map(({ kind }) => kind)
  expect([kinds([]), kinds([goal])]).toEqual([[], ["unassigned"]])
})
