import { describe, expect, test } from "vitest"

import type { Category } from "@/lib/categories"
import { weekdayOf } from "@/lib/finance/dates"
import { sum } from "@/lib/finance/money"
import {
  before,
  flowsIn,
  highest,
  keptByMonth,
  lastMonths,
  monthsIn,
  monthSoFar,
  places,
  quietDays,
  reportCsv,
  shades,
  shareKept,
  totalsIn,
  trends,
  within,
  yearOfDays,
  yearTo,
} from "@/lib/finance/reports"
import { sample } from "@/lib/finance/sample"
import { cashFlow, isSpending, spentIn } from "@/lib/finance/spending"
import type { Transaction } from "@/lib/finance/types"

const { transactions } = sample

/** A small ledger: each line is a date, a category, an amount and, if it matters, what it was. */
const ledger = (...lines: [date: string, category: Category, amount: number, description?: string][]): Transaction[] =>
  lines.map(([date, category, amount, description = category], i) => ({
    id: String(i),
    date,
    category,
    amount,
    description,
    account: "checking",
    status: "posted",
  }))

const november = { from: "2026-11-01", to: "2026-11-30" }

describe("periods", () => {
  test("are whole months, or this one so far", () => {
    expect(lastMonths(sample, 6)).toEqual({ from: "2026-06-01", to: "2026-11-30" })
    expect(monthSoFar(sample)).toEqual({ from: "2026-12-01", to: sample.today })
    expect(monthsIn({ from: "2025-11-01", to: "2026-02-28" })).toEqual(["2025-11", "2025-12", "2026-01", "2026-02"])
  })
  test("go no further back than there is anything to look back on", () => {
    const since = (day: string) => ({ ...sample, since: day })
    expect(lastMonths(since("2026-10-14"), 6)).toEqual({ from: "2026-10-01", to: "2026-11-30" })
    expect(lastMonths(since("2026-10-14"), 1)).toEqual(november)
    // The first month is not over, and until it is there is none to look back on.
    expect(lastMonths(since("2026-12-03"), 1)).toEqual(november)
  })
  test("are held against the same length of time before", () => {
    expect(before(sample, lastMonths(sample, 6))).toEqual({ from: "2025-12-01", to: "2026-05-31" })
    expect(before(sample, { from: "2026-03-01", to: "2026-03-31" })).toEqual({ from: "2026-02-01", to: "2026-02-28" })
    // A month that is not over is held against as many days of the last.
    expect(before(sample, monthSoFar(sample))).toEqual({ from: "2026-11-01", to: "2026-11-09" })
    // The ledger starts with the twelve months, so there is nothing before them.
    expect(before(sample, lastMonths(sample, 12))).toBeNull()
  })
  test("hold their first and last day", () => {
    const days = ledger(["2026-10-31", "Dining", -1], ["2026-11-01", "Dining", -2], ["2026-11-30", "Dining", -3], ["2026-12-01", "Dining", -4])
    expect(within(days, november).map((t) => t.amount)).toEqual([-2, -3])
  })
})

describe("in, out and kept", () => {
  test("come to what the overview's cash flow says", () => {
    expect(totalsIn(transactions, lastMonths(sample, 6))).toEqual({ income: 32246.74, spending: 24684.06, kept: 7562.68 })
    const months = cashFlow(sample)
    const year = totalsIn(transactions, lastMonths(sample, 12))
    expect(year.income).toBe(sum(months.map((month) => month.income)))
    expect(year.spending).toBe(sum(months.map((month) => month.spending)))
  })
  test("the part kept is of what came in", () => {
    expect(shareKept({ income: 200, kept: 50 })).toBe(0.25)
    expect(shareKept({ income: 200, kept: -50 })).toBe(-0.25)
    expect(shareKept({ income: 0, kept: -50 })).toBeNull()
  })
  test("each month's part", () => {
    const some = ledger(["2026-10-05", "Income", 100], ["2026-10-06", "Dining", -40], ["2026-11-06", "Dining", -40])
    expect(keptByMonth(some, november).slice(-2)).toEqual([
      { month: "2026-10", value: 0.6 },
      { month: "2026-11", value: null },
    ])
  })
  test("the most is in the month that has it, whatever the others have", () => {
    const months = (...values: (number | null)[]) => values.map((value, i) => ({ month: `2026-0${i + 1}`, value }))
    expect(highest(months(null, 0.2, 0.4, 0.4, 0.1, null)).month).toBe("2026-04")
    expect(highest(months(-0.5, -0.1, null)).month).toBe("2026-02")
  })
})

describe("flows", () => {
  const amounts = (flows: { label: string; amount: number }[]) => Object.fromEntries(flows.map((flow) => [flow.label, flow.amount]))

  test("what is left over is kept, and comes first", () => {
    const { sources, uses } = flowsIn(
      ledger(
        ["2026-11-01", "Income", 1000, "Salary"],
        ["2026-11-15", "Income", 1000, "Salary"],
        ["2026-11-30", "Income", 5, "Savings interest"],
        ["2026-11-02", "Dining", -30],
        ["2026-11-03", "Housing", -900],
        ["2026-11-04", "Transfers", -500]
      ),
      november
    )
    expect(amounts(sources)).toEqual({ Salary: 2000, "Savings interest": 5 })
    expect(uses.map((flow) => flow.label)).toEqual(["Kept", "Housing", "Dining"])
    expect(amounts(uses)).toEqual({ Kept: 1075, Housing: 900, Dining: 30 })
  })
  test("what there was not enough for comes from what there was already", () => {
    const { sources, uses } = flowsIn(ledger(["2026-11-01", "Income", 100, "Salary"], ["2026-11-02", "Dining", -150]), november)
    expect(amounts(sources)).toEqual({ "From what you had": 50, Salary: 100 })
    expect(amounts(uses)).toEqual({ Dining: 150 })
  })
  test("a category that comes out ahead is money in", () => {
    const { sources, uses } = flowsIn(ledger(["2026-11-01", "Shopping", 30], ["2026-11-02", "Dining", -10]), november)
    expect(amounts(sources)).toEqual({ "Shopping refunds": 30 })
    expect(amounts(uses)).toEqual({ Kept: 20, Dining: 10 })
  })
  test("both sides come to the same in every period", () => {
    for (const period of [monthSoFar(sample), lastMonths(sample, 1), lastMonths(sample, 3), lastMonths(sample, 6), lastMonths(sample, 12)]) {
      const { sources, uses } = flowsIn(transactions, period)
      expect(sum(uses.map((flow) => flow.amount))).toBe(sum(sources.map((flow) => flow.amount)))
    }
  })
  test("nothing in and nothing out is no flows", () => {
    expect(flowsIn([], november)).toEqual({ sources: [], uses: [] })
  })
})

describe("categories over time", () => {
  test("come to the period's spending, and to the period's months", () => {
    const period = lastMonths(sample, 6)
    const categories = trends(sample, period)
    expect(sum(categories.map((category) => category.total))).toBe(totalsIn(transactions, period).spending)
    const groceries = categories.find((category) => category.category === "Groceries")!
    expect(groceries.months).toHaveLength(12)
    expect(sum(groceries.months.slice(-6).map((month) => month.value))).toBe(groceries.total)
    expect(sum(groceries.months.slice(0, 6).map((month) => month.value))).toBe(groceries.previous)
  })
  test("this month is held against the same days of the last", () => {
    const some = ledger(["2026-11-09", "Dining", -10], ["2026-11-10", "Dining", -100], ["2026-12-01", "Dining", -25])
    const dining = trends({ ...sample, transactions: some }, monthSoFar(sample)).find((each) => each.category === "Dining")
    expect(dining).toMatchObject({ total: 25, previous: 10 })
  })
  test("the twelve months end with the period", () => {
    expect(yearTo(lastMonths(sample, 1)).at(0)).toBe("2025-12")
    expect(yearTo(lastMonths(sample, 1)).at(-1)).toBe("2026-11")
    expect(yearTo(monthSoFar(sample)).at(-1)).toBe("2026-12")
  })
})

describe("the year by day", () => {
  test("is in weeks from Sunday, from the first day to today", () => {
    const weeks = yearOfDays(sample)
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    const days = weeks.flat()
    days.forEach((day, i) => day && expect(weekdayOf(day.date)).toBe(i % 7))
    const drawn = days.filter((day) => day !== null)
    expect(drawn[0]!.date).toBe("2025-12-01")
    expect(drawn.at(-1)!.date).toBe(sample.today)
    expect(drawn).toHaveLength(374)
    const bought = transactions.filter((t) => isSpending(t) && t.amount < 0)
    expect(sum(drawn.map((day) => day.amount))).toBe(sum(bought.map((t) => -t.amount)))
  })
  test("a day is darker than the quarter, half, three quarters and 95% of days below it", () => {
    expect(shades(Array.from({ length: 101 }, (_, i) => i))).toEqual([26, 51, 76, 96])
    expect(shades([])).toEqual([0, 0, 0, 0])
  })
  test("quiet days are the ones with nothing spent", () => {
    const some = ledger(
      ["2026-11-03", "Dining", -10],
      ["2026-11-04", "Income", 500],
      ["2026-11-08", "Dining", -10],
      // Money back on a day nothing else was bought.
      ["2026-11-09", "Shopping", 20]
    )
    expect(quietDays(some, { from: "2026-11-01", to: "2026-11-10" })).toEqual({
      count: 8,
      longest: { from: "2026-11-04", days: 4 },
    })
    expect(quietDays(some, { from: "2026-11-08", to: "2026-11-08" }).count).toBe(0)
  })
})

describe("places", () => {
  test("are ranked by amount, without what comes every month", () => {
    const top = places(transactions, lastMonths(sample, 6))
    expect(top[0]).toEqual({ name: "Juniper Market", category: "Groceries", amount: 2738.82, count: 27 })
    expect(top.map((place) => place.amount)).toEqual(top.map((place) => place.amount).sort((a, b) => b - a))
    const names = top.map((place) => place.name)
    for (const bill of ["Cedar Lane Apartments", "Brightwater Utilities", "Lumio TV"]) expect(names).not.toContain(bill)
  })
  test("are those who send bills too, when something was bought from them", () => {
    const [bill, router] = ledger(
      ["2026-11-12", "Bills", -65, "Harbor Fiber"],
      ["2026-11-13", "Shopping", -120, "Harbor Fiber"]
    )
    expect(places([{ ...bill!, settles: "internet:2026-11" }], november)).toEqual([])
    expect(places([{ ...bill!, settles: "internet:2026-11" }, router!], november)).toMatchObject([
      { name: "Harbor Fiber", amount: 185, count: 2 },
    ])
  })
})

describe("the file", () => {
  test("lists what came in, what went out and what was kept, with their totals", () => {
    const some = ledger(["2026-11-01", "Income", 1000.5, "Salary"], ["2026-11-02", "Dining", -30], ["2026-11-03", "Housing", -900])
    expect(reportCsv(some, november)).toBe(
      [
        "Kind,Name,Amount",
        "Came in,Salary,1000.50",
        "Came in,Total,1000.50",
        "Went out,Housing,900.00",
        "Went out,Dining,30.00",
        "Went out,Total,930.00",
        "Kept,Total,70.50",
      ].join("\r\n")
    )
  })
  test("says by how much more went out, and does not count that as money in", () => {
    const rows = reportCsv(ledger(["2026-11-01", "Income", 100, "Salary"], ["2026-11-02", "Dining", -150]), november).split("\r\n")
    expect(rows).toContain("Came in,Total,100.00")
    expect(rows).toContain("Kept,Total,-50.00")
    expect(rows.join()).not.toContain("had")
  })
  test("quotes what would break a row, and defuses what a spreadsheet would run", () => {
    const rows = reportCsv(
      ledger(["2026-11-01", "Income", 3, 'Refund, "late"'], ["2026-11-02", "Income", 2, "=1+1"]),
      november
    ).split("\r\n")
    expect(rows).toContain('Came in,"Refund, ""late""",3.00')
    expect(rows).toContain("Came in,'=1+1,2.00")
  })
  test("agrees with the page", () => {
    const rows = reportCsv(transactions, lastMonths(sample, 6)).split("\r\n")
    expect(rows).toContain("Came in,Total,32246.74")
    expect(rows).toContain("Kept,Total,7562.68")
    expect(rows).toContain(`Went out,Groceries,${sum(monthsIn(lastMonths(sample, 6)).map((month) => spentIn(transactions, month, "Groceries"))).toFixed(2)}`)
  })
})
