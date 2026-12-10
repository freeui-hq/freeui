import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import { occurrences } from "@/lib/finance/bills"
import { billTotals, isEstimate } from "@/lib/finance/planning"
import type { Account, Recurring, State, Transaction } from "@/lib/finance/types"

import { aState } from "./a-state"

const checking: Account = { id: "daily", name: "Daily", kind: "checking", last4: "1", institution: "A bank", opening: 9000 }

const recurring = (
  id: string,
  day: number,
  amount: number,
  more: Partial<Extract<Recurring, { kind: "bill" | "subscription" | "income" }>> = {}
): Recurring => ({ id, name: id, kind: "bill", category: "Bills", account: "daily", day, amount, autopay: true, ...more })

/** A payment of something recurring. */
const paid = (settles: string, date: string, amount: number): Transaction => ({
  id: settles,
  date,
  description: settles,
  category: "Bills",
  account: "daily",
  amount,
  status: "posted",
  settles,
})

/** December 9, with the bills and the payments a test is about. */
const state = (recurring: Recurring[], transactions: Transaction[] = [], more: Partial<State> = {}) =>
  aState({ accounts: [checking], recurring, transactions, ...more })

describe("a bill that has been paid", () => {
  const power = recurring("Power", 3, 105, { amounts: { "2026-11": 90, "2026-12": 96.4 } })
  const state12 = state(
    [power],
    [paid("Power:2026-12", "2026-12-02", -101.5), paid("Power:2026-11", "2026-11-04", -88)]
  )

  test("says what was paid, whatever it was expected to come to", () => {
    expect(occurrences(state12)[0]).toMatchObject({ status: "paid", amount: 101.5 })
    expect(occurrences(state12, "2026-11")[0]).toMatchObject({ status: "paid", amount: 88 })
    expect(billTotals(state12).paid.amount).toBe(101.5)
    expect(answer(["Did I pay Power?"], state12).text).toContain("$101.50")
  })
  test("is no guess, even for a month nobody said an amount for", () => {
    const early = state([power], [paid("Power:2027-01", "2026-12-09", -105)])
    expect(occurrences(early, "2027-01").map(isEstimate)).toEqual([false])
    expect(occurrences(early, "2027-02").map(isEstimate)).toEqual([true])
  })
})
