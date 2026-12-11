import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import { accountSummaries, balanceHistory, balanceOn, cashOn, netWorthHistory, netWorthOn, owedOn } from "@/lib/finance/balances"
import { nextPay, occurrences, upcomingBills } from "@/lib/finance/bills"
import { readCopy } from "@/lib/finance/copy"
import { addMonths, dayIn, daysInMonth, sameDay } from "@/lib/finance/dates"
import { goalOutlook, goalTotals } from "@/lib/finance/goals"
import { investedOn } from "@/lib/finance/investments"
import { allocation, portfolioHistory, portfolioOn, positions } from "@/lib/finance/portfolio"
import { sum } from "@/lib/finance/money"
import { leftToSpend } from "@/lib/finance/planning"
import { sample } from "@/lib/finance/sample"
import { budgetsFor, cashFlow, costOf, isSpending, merchants, spendingByCategory, spendingByDay, spentIn } from "@/lib/finance/spending"
import { outlookIn } from "@/lib/format"

const { transactions } = sample

describe("dates", () => {
  test("months roll over the year", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01")
    expect(addMonths("2026-01", -1)).toBe("2025-12")
    expect(addMonths("2026-03", -27)).toBe("2023-12")
  })
  test("a day past the end of a month is the month's last", () => {
    expect(daysInMonth("2028-02")).toBe(29)
    expect(dayIn("2026-02", 31)).toBe("2026-02-28")
    expect(sameDay("2026-03-31", -1)).toBe("2026-02-28")
  })
})

describe("balances", () => {
  test("net worth is cash and investments less what the card owes", () => {
    expect(netWorthOn(sample)).toBe(77508.64)
    expect(netWorthOn(sample)).toBeCloseTo(cashOn(sample) + investedOn(sample) - owedOn(sample), 2)
  })
  test("every chart ends on the balance its page shows", () => {
    for (const account of accountSummaries(sample)) {
      expect(balanceHistory(sample, [account.id]).at(-1)!.value).toBe(account.balance)
      expect(account.history.at(-1)!.value).toBe(account.balance)
    }
    expect(netWorthHistory(sample).at(-1)!.value).toBe(netWorthOn(sample))
  })
  test("a transaction moves its own account and net worth by its amount", () => {
    const more = [{ ...transactions[0]!, id: "new", account: "checking", amount: -100 }, ...transactions]
    expect(balanceOn({ ...sample, transactions: more }, "checking")).toBeCloseTo(balanceOn(sample, "checking") - 100, 2)
    expect(balanceOn({ ...sample, transactions: more }, "savings")).toBe(balanceOn(sample, "savings"))
    expect(netWorthOn({ ...sample, transactions: more })).toBeCloseTo(netWorthOn(sample) - 100, 2)
  })
})

test("the two sides of every transfer know each other, and come to nothing", () => {
  const transfers = transactions.filter((t) => t.category === "Transfers")
  expect(transfers.length).toBeGreaterThan(40)
  for (const t of transfers) {
    const other = transactions.find(({ id }) => id === t.otherSide)
    expect(other).toMatchObject({ otherSide: t.id, date: t.date, amount: -t.amount })
    expect(other!.account).not.toBe(t.account)
  }
})

describe("spending", () => {
  test("November comes to the same total everywhere", () => {
    expect(spentIn(transactions, "2026-11")).toBe(4638.3)
    expect(cashFlow(sample).at(-1)).toMatchObject({ month: "2026-11", spending: 4638.3 })
    expect(sum(spendingByCategory(sample).map((category) => category.amount))).toBe(4638.3)
    expect(sum(budgetsFor(sample).map((budget) => budget.spent))).toBe(4638.3)
  })
  test("transfers and pay are not spending, and a refund lowers it", () => {
    expect(transactions.filter(isSpending).some((t) => t.category === "Transfers" || t.category === "Income")).toBe(false)
    expect(spendingByCategory(sample).find((category) => category.id === "shopping")!.amount).toBe(420.5)
  })
  test("what is left this month is the budgets less what was spent, and what bills are still to take", () => {
    expect(leftToSpend(sample)).toEqual({
      limit: 4735,
      spent: 2516.07,
      setAside: 401.98,
      left: 1816.95,
      days: 23,
      perDay: 79,
    })
  })
  test("merchants add up to the year, and days to what was bought", () => {
    const bought = transactions.filter((t) => isSpending(t) && t.amount < 0)
    expect(sum([...spendingByDay(transactions).values()])).toBe(sum(bought.map((t) => -t.amount)))
    expect(sum(merchants(transactions).map((merchant) => merchant.amount))).toBe(costOf(transactions))
  })
})

describe("bills", () => {
  test("what is to pay in the next thirty days, whichever account pays it", () => {
    const bills = upcomingBills(sample)
    expect(bills.map((bill) => bill.id)).toEqual([
      "gym:2026-12",
      "transit:2026-12",
      "internet:2026-12",
      "insurance:2026-12",
      "tv:2026-12",
      "card:2026-12",
      "music:2026-12",
      "phone:2026-12",
      "rent:2027-01",
      "power:2027-01",
      "gym:2027-01",
    ])
    expect(sum(bills.map((bill) => bill.amount))).toBe(3811.43)
    expect(bills[0]!.status).toBe("overdue")
  })
  test("last month is all paid", () => {
    expect(occurrences(sample, "2026-11").every((occurrence) => occurrence.status === "paid")).toBe(true)
  })
  test("paying a bill settles it", () => {
    const paid = [{ ...transactions[0]!, id: "new", settles: "gym:2026-12" }, ...transactions]
    expect(occurrences({ ...sample, transactions: paid }).find((occurrence) => occurrence.id === "gym:2026-12")!.status).toBe("paid")
    expect(upcomingBills({ ...sample, transactions: paid })).toHaveLength(10)
  })
  test("pay comes on the 15th", () => {
    expect(nextPay(sample)).toMatchObject({ due: "2026-12-15", amount: 2650 })
  })
})

describe("goals", () => {
  test("goals never hold more than savings does", () => {
    const { savings, saved, unassigned } = goalTotals(sample)
    expect(saved).toBeLessThanOrEqual(savings)
    expect(unassigned).toBeCloseTo(savings - saved, 2)
  })
  test("the outlook counts whole months", () => {
    const goal = { id: "x", name: "X", target: 1000, saved: 400, monthly: 150, by: "2027-04" }
    expect(goalOutlook(goal, sample.today)).toMatchObject({ left: 600, reachedBy: "2027-04", onTrack: true, needed: 150 })
    expect(goalOutlook({ ...goal, monthly: 100 }, sample.today)).toMatchObject({ reachedBy: "2027-06", onTrack: false })
    expect(goalOutlook({ ...goal, saved: 1000 }, sample.today)).toMatchObject({ left: 0, onTrack: true })
    expect(goalOutlook({ ...goal, monthly: 0 }, sample.today)).toMatchObject({ reachedBy: null, isFar: false, onTrack: false })
  })
  test("a goal that takes more than a hundred years has no month to be reached in", () => {
    const goal = { id: "x", name: "A castle", target: 5000000, saved: 0, monthly: 1 }
    expect(goalOutlook(goal, sample.today)).toMatchObject({ reachedBy: null, isFar: true, onTrack: false })
    expect(outlookIn(goal, sample.today)).toBe("In more than a hundred years")
    const { text, figure } = answer(["When will I reach my castle?"], { ...sample, goals: [goal] })
    expect(text).toContain("more than a hundred years")
    expect(figure).toMatchObject({ rows: [{ note: "In more than a hundred years" }] })
    expect(outlookIn({ ...goal, target: 1200 }, sample.today)).toBe("By December 2126")
    expect(outlookIn({ ...goal, target: 1201 }, sample.today)).toBe("In more than a hundred years")
  })
})

describe("investments", () => {
  test("positions and asset classes add up to the portfolio", () => {
    expect(portfolioHistory(sample).at(-1)!.value).toBe(43369.23)
    expect(sum(positions(sample).map((position) => position.value))).toBe(43369.23)
    expect(sum(allocation(sample).map((part) => part.value))).toBe(43369.23)
    expect(positions(sample).reduce((total, position) => total + position.weight, 0)).toBeCloseTo(1, 6)
    expect(portfolioOn(sample)).toBe(43369.23)
  })
})

test("a copy of the sample can be read back in", () => {
  expect(readCopy(JSON.stringify(sample))).toEqual({ copy: sample })
})
