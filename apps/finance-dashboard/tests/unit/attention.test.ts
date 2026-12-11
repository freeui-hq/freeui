import { expect, test } from "vitest"

import { attention, notices } from "@/lib/finance/attention"
import type { Account, Transaction } from "@/lib/finance/types"

import { aState } from "./a-state"

/* What the overview says wants doing, and what the bell tells. See bills.test.ts for what is late, and past-zero.test.ts. */

test("a budget that is gone over wants attention that month, and is in the bell the next", () => {
  const dinner = (date: string, amount: number): Transaction => ({
    id: date,
    date,
    description: "Little Fig",
    category: "Dining",
    account: "daily",
    amount: -amount,
    status: "posted",
  })
  const spent = (december: number, november: number) =>
    aState({ limits: { Dining: 100 }, transactions: [dinner("2026-12-05", december), dinner("2026-11-05", november)] })

  expect(attention(spent(120, 130))).toMatchObject([{ kind: "over-budget", category: "Dining", spent: 120, limit: 100 }])
  expect(notices(spent(120, 130))).toMatchObject([
    { kind: "over-budget", category: "Dining", spent: 130, limit: 100, month: "2026-11", date: "2026-12-01" },
  ])
  // All of it is not over it.
  expect([attention(spent(100, 100)), notices(spent(100, 100))]).toEqual([[], []])
})

test("savings without a goal want one when there are enough of them", () => {
  const savings = (opening: number): Account => ({ id: "rainy", name: "Rainy", kind: "savings", opening })
  const goals = [{ id: "boat", name: "A boat", target: 900, saved: 400, monthly: 50 }]
  const wants = (held: number) => attention(aState({ accounts: [savings(held)], goals }))
  expect(wants(649)).toEqual([])
  expect(wants(650)).toMatchObject([{ kind: "unassigned", amount: 250 }])
})
