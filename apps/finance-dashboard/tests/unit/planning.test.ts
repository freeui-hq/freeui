import { describe, expect, test } from "vitest"

import { occurrences, yearlyCost } from "@/lib/finance/bills"
import { sum } from "@/lib/finance/money"
import {
  billTotals,
  budgetTotal,
  canPay,
  dayAfterKey,
  isEstimate,
  leftToSpend,
  monthGone,
  monthlyAsked,
  monthlyPay,
  monthlySaving,
  monthsBetween,
  progressOf,
  spendingUpTo,
  usualSpending,
  weeksOf,
} from "@/lib/finance/planning"
import { sample } from "@/lib/finance/sample"
import { budgetsFor, spentIn } from "@/lib/finance/spending"

const { transactions } = sample

describe("budgets", () => {
  test("this month is what the overview shows, with what is left a day", () => {
    expect(budgetTotal(sample, "2026-12")).toEqual(leftToSpend(sample))
  })
  test("a past month says how it ended, under or over", () => {
    expect(budgetTotal(sample, "2026-11")).toMatchObject({ limit: 4735, spent: 4638.3, left: 96.7 })
    expect(budgetTotal(sample, "2026-10")).toMatchObject({ spent: 4739.22, left: -4.22 })
  })
  test("the categories add up to the month", () => {
    for (const month of ["2025-12", "2026-10", "2026-12"]) {
      expect(sum(budgetsFor(sample, month).map((budget) => budget.spent))).toBe(budgetTotal(sample, month).spent)
    }
  })
  test("what has no limit is in none of them", () => {
    const some = { ...sample, limits: { Dining: 400 } }
    // The bills that are still to come are for other things.
    expect(leftToSpend(some)).toMatchObject({ limit: 400, spent: spentIn(transactions, "2026-12", "Dining"), setAside: 0 })
    expect(budgetTotal(some, "2026-11").spent).toBe(spentIn(transactions, "2026-11", "Dining"))
    expect(leftToSpend({ ...some, limits: {} })).toMatchObject({ limit: 0, spent: 0, setAside: 0, left: 0 })
  })
  test("nine days of December's thirty-one have gone", () => {
    expect(monthGone(sample)).toBeCloseTo(0.2903, 4)
  })
  test("six months end on the one shown, and stop where the ledger begins", () => {
    const history = spendingUpTo(sample, "Groceries", "2026-12")
    expect(history.map((each) => each.month)).toEqual(["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"])
    expect(history.at(-1)!.spent).toBe(spentIn(transactions, "2026-12", "Groceries"))
    expect(history[3]!.spent).toBe(675.46)
    expect(spendingUpTo(sample, "Groceries", "2026-01").map((each) => each.month)).toEqual(["2025-12", "2026-01"])
  })
  test("what is usual averages the six months before this one", () => {
    // 387.55 to 675.46, and two flights and a stay: 486.20 + 712 + 586.40.
    expect(usualSpending(sample, "Groceries")).toBe(522.32)
    expect(usualSpending(sample, "Travel")).toBe(297.43)
  })
  test("a month's pay is two paydays, without the bonus", () => {
    expect(monthlyPay(sample)).toBe(5300)
  })
})

describe("bills", () => {
  test("what is left to pay and what is paid are all of the month's bills", () => {
    const { count, toPay, overdue, paid } = billTotals(sample)
    expect({ count, toPay: toPay.amount, overdue: overdue.amount, paid: paid.amount }).toEqual({
      count: 9,
      toPay: 401.98,
      overdue: 39,
      paid: 2246.4,
    })
    expect(toPay.bills).toHaveLength(7)
    expect(overdue.bills.map((bill) => bill.id)).toEqual(["gym:2026-12"])
  })
  test("paying the late one takes it from one side to the other", () => {
    const after = billTotals({
      ...sample,
      transactions: [{ ...transactions[0]!, id: "new", amount: -39, settles: "gym:2026-12" }, ...transactions],
    })
    expect(after).toMatchObject({ toPay: { amount: 362.98 }, overdue: { amount: 0 }, paid: { amount: 2285.4 } })
  })
  test("what waits for you can be paid, and what pays itself or comes in cannot", () => {
    const payable = (month: string, ledger = transactions) =>
      occurrences({ ...sample, transactions: ledger }, month).filter((item) => canPay(sample, item)).map((item) => item.recurring.id)
    expect(payable("2026-12")).toEqual(["gym", "phone"])
    expect(payable("2026-11")).toEqual([])
    // January's power bill and phone are due then, and not yet.
    expect(payable("2027-01")).toEqual([])
    // Deleting the payments of the 1st and the 2nd leaves rent and the transfer late, and pay not yet come.
    const without = transactions.filter((t) => t.date > "2026-12-02" || t.date < "2026-12-01")
    expect(payable("2026-12", without)).toEqual(["rent", "save", "gym", "phone"])
  })
  test("only a power bill that has not come is a guess", () => {
    const guesses = (month: string) => occurrences(sample, month).filter(isEstimate).map((item) => item.recurring.id)
    expect(guesses("2026-12")).toEqual([])
    expect(guesses("2027-01")).toEqual(["power"])
  })
  test("a year of bills and subscriptions is twelve of each", () => {
    expect(yearlyCost(sample, "bill")).toBe(31560)
    expect(yearlyCost(sample, "subscription")).toBe(323.76)
  })
})

describe("the calendar", () => {
  test("weeks start on Sunday and hold every day once", () => {
    const december = weeksOf("2026-12")
    expect(december).toHaveLength(5)
    expect(december[0]).toEqual([null, null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"])
    expect(december[4]).toEqual(["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null])
    expect(december.flat().filter(Boolean)).toHaveLength(31)
    // Four Sundays exactly, and a month that needs six rows.
    expect(weeksOf("2026-02")).toHaveLength(4)
    expect(weeksOf("2026-08")).toHaveLength(6)
  })
  test("arrow keys cross into the months on either side", () => {
    expect(dayAfterKey(sample, "2026-12-09", "ArrowRight")).toBe("2026-12-10")
    expect(dayAfterKey(sample, "2026-12-01", "ArrowLeft")).toBe("2026-11-30")
    expect(dayAfterKey(sample, "2026-12-28", "ArrowDown")).toBe("2027-01-04")
    expect(dayAfterKey(sample, "2026-12-03", "ArrowUp")).toBe("2026-11-26")
  })
  test("Home and End stop at the ends of the week, or of the month", () => {
    expect(dayAfterKey(sample, "2026-12-09", "Home")).toBe("2026-12-06")
    expect(dayAfterKey(sample, "2026-12-09", "End")).toBe("2026-12-12")
    expect(dayAfterKey(sample, "2026-12-03", "Home")).toBe("2026-12-01")
    expect(dayAfterKey(sample, "2026-12-29", "End")).toBe("2026-12-31")
  })
  test("Page Up and Page Down keep the day, or take the month's last", () => {
    expect(dayAfterKey(sample, "2026-12-09", "PageUp")).toBe("2026-11-09")
    expect(dayAfterKey(sample, "2026-12-09", "PageDown")).toBe("2027-01-09")
    expect(dayAfterKey(sample, "2026-12-31", "PageUp")).toBe("2026-11-30")
  })
  test("it stays put where it ends, and leaves other keys alone", () => {
    expect(dayAfterKey(sample, "2025-12-03", "ArrowUp")).toBe("2025-12-03")
    expect(dayAfterKey(sample, "2025-12-15", "PageUp")).toBe("2025-12-15")
    expect(dayAfterKey(sample, "2027-03-31", "ArrowRight")).toBe("2027-03-31")
    expect(dayAfterKey(sample, "2027-03-10", "PageDown")).toBe("2027-03-10")
    expect(dayAfterKey(sample, "2026-12-09", "a")).toBeNull()
  })
})

describe("goals", () => {
  test("a goal is between empty and full", () => {
    expect(progressOf({ saved: 1150, target: 1800 })).toBeCloseTo(0.6389, 4)
    expect(progressOf({ saved: 2000, target: 1800 })).toBe(1)
    expect(progressOf({ saved: 0, target: 1800 })).toBe(0)
    expect(progressOf({ saved: 0, target: 0 })).toBe(1)
  })
  test("months are counted across years", () => {
    expect(monthsBetween("2027-04", "2027-05")).toBe(1)
    expect(monthsBetween("2026-12", "2029-07")).toBe(31)
  })
  test("the goals share what goes into savings each month, until they are full", () => {
    expect(monthlySaving(sample)).toBe(1200)
    expect(monthlyAsked(sample.goals)).toBe(monthlySaving(sample))
    expect(monthlyAsked(sample.goals.map((goal) => (goal.id === "bike" ? { ...goal, saved: 1800 } : goal)))).toBe(1050)
  })
})
