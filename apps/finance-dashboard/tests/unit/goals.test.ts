import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import { goalTotals, takenFromGoals } from "@/lib/finance/goals"
import type { Account, Goal, Recurring, Transaction } from "@/lib/finance/types"
import { formatMoney, outlookIn } from "@/lib/format"

import { aState } from "./a-state"

const account = (id: string, kind: Account["kind"], opening: number): Account => ({
  id,
  name: id,
  kind,
  last4: "0000",
  institution: "A bank",
  opening,
})
const goal = (id: string, saved: number): Goal => ({ id, name: id, target: 5000, saved, monthly: 50 })

/** $1,200 of savings in two accounts, of which no goal has claimed $200. */
const state = aState({
  accounts: [account("daily", "checking", 500), account("rainy", "savings", 1000), account("sunny", "savings", 200)],
  goals: [goal("boat", 700), goal("bike", 300)],
})

describe("when a goal is reached", () => {
  /** With so much going into savings each month. The two ask for $100. */
  const saving = (amount: number) => {
    const monthly: Recurring = { id: "save", name: "Save", kind: "transfer", category: "Transfers", account: "daily", to: "rainy", day: 5, amount, autopay: true }
    return { ...state, recurring: [monthly] }
  }
  const says = (amount: number) => {
    const after = saving(amount)
    return [outlookIn(after.goals[0]!, after), answer(["How are my goals doing?"], after).text]
  }

  test("is said when what goes into savings covers what they ask for", () => {
    const [when, text] = says(100)
    expect(when).toBe("By February 2034")
    expect(text).toContain("on track")
  })
  test.each([0, 99])("is up to someone when only $%s goes in", (amount) => {
    const [when, text] = says(amount)
    expect(when).toBe("By February 2034, if you save for it")
    expect(text).not.toContain("on track")
    expect(text).toContain("Less goes into savings each month than they ask for.")
  })
})

describe("money that is moved out of savings", () => {
  const out: Transaction = {
    id: "out",
    date: state.today,
    description: "Transfer to daily",
    category: "Transfers",
    account: "rainy",
    amount: -250,
    status: "posted",
  }
  const after = { ...state, transactions: [out, { ...out, id: "in", account: "daily", amount: 250 }] }

  test("is what no goal has claimed first, and then what they hold", () => {
    expect(takenFromGoals(state, "rainy", "daily", 200)).toBe(0)
    expect(takenFromGoals(state, "rainy", "daily", 250)).toBe(50)
    expect(goalTotals(after).unassigned).toBe(-50)
    expect(takenFromGoals(after, "rainy", "daily", 10)).toBe(10)
  })
  test("is still savings when it goes to the other account of them, and other money never was", () => {
    expect(takenFromGoals(state, "rainy", "sunny", 900)).toBe(0)
    expect(takenFromGoals(state, "daily", "rainy", 400)).toBe(0)
  })
  test("is missed by the goals, which the assistant says", () => {
    const { text } = answer(["How are my goals doing?"], after)
    expect(text).toContain(`They hold **${formatMoney(50)}** more than there is in savings.`)
    expect(answer(["How are my goals doing?"], state).text).not.toContain("more than there is")
  })
})
