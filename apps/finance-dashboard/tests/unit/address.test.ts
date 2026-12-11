import { describe, expect, test } from "vitest"

import { narrowed } from "@/components/app/transactions/narrowed"
import { monthAsked } from "@/lib/address"
import { isDay, isMonth } from "@/lib/finance/dates"
import type { Transaction } from "@/lib/finance/types"
import { formatDate, formatPeriod } from "@/lib/format"
import { transactionsPath } from "@/lib/paths"

import { aState } from "./a-state"

/* Anyone can type an address, so what it asks for may be nonsense. */

describe("days and months", () => {
  test.each(["2026-12-09", "2028-02-29"])("%s is a day", (text) => expect(isDay(text)).toBe(true))
  test.each(["", "2026-02-30", "2026-13-01", "2026-12", "2026-12-9", "tomorrow"])("“%s” is not", (text) =>
    expect(isDay(text)).toBe(false)
  )
  test.each(["", "2026-13", "2026-1", "2026", "2026-12-09"])("“%s” is not a month", (text) =>
    expect(isMonth(text)).toBe(false)
  )
})

describe("the month an address asks for", () => {
  test.each([
    ["month=2026-11", "2026-11"],
    ["month=2025-12", "2025-12"],
    ["", null],
    ["month=", null],
    ["month=2025-11", null],
    ["month=2027-01", null],
    ["month=2026-00", null],
    ["month=november", null],
  ])("“%s” is %s", (query, month) =>
    expect(monthAsked(new URLSearchParams(query), "2025-12", "2026-12")).toBe(month)
  )
})

describe("the transactions an address asks for", () => {
  const bought = (id: string, date: string, description: string, merchant?: string): Transaction => ({
    id,
    date,
    description,
    ...(merchant ? { merchant } : {}),
    category: "Dining",
    account: "checking",
    amount: -5,
    status: "posted",
  })
  const state = aState({
    transactions: [
      bought("today", "2026-12-09", "Tidepool Kitchen"),
      bought("back", "2026-11-30", "Dinner refund", "Tidepool Kitchen"),
      bought("tea", "2026-11-01", "Little Fig"),
      bought("first", "2026-10-31", "Tidepool Kitchen"),
    ],
  })
  const ids = (query: string) => narrowed(new URLSearchParams(query), state).listed.map(({ id }) => id)

  test.each([
    ["", ["today", "back", "tea", "first"]],
    ["month=2026-11", ["back", "tea"]],
    ["from=2026-10-31&to=2026-11-01", ["tea", "first"]],
    ["from=2026-11-30", ["today", "back"]],
    ["name=Tidepool+Kitchen", ["today", "back", "first"]],
    ["name=Tidepool+Kitchen&month=2026-11", ["back"]],
    ["name=Nowhere", []],
    ["month=2031-40&from=soon", ["today", "back", "tea", "first"]],
  ])("“%s”", (query, found) => expect(ids(query)).toEqual(found))

  test("are what a link to them asks for", () => {
    const link = transactionsPath({ name: "Tidepool Kitchen", from: "2026-11-01", to: "2026-12-09", category: undefined })
    expect(link).toBe("/transactions?name=Tidepool+Kitchen&from=2026-11-01&to=2026-12-09")
    expect(ids(link.split("?")[1]!)).toEqual(["today", "back"])
    // The days of a whole month are the month.
    expect(transactionsPath({ from: "2026-11-01", to: "2026-11-30" })).toBe("/transactions?month=2026-11")
    expect(transactionsPath({})).toBe("/transactions")
  })
})

const [named, month, short, full] = (["monthYear", "month", "short", "full"] as const).map(
  (style) => (iso: string) => formatDate(iso, style)
)
test.each([
  ["2026-11-01", "2026-11-30", named("2026-11")],
  ["2026-06-01", "2026-11-30", `${month("2026-06")} to ${named("2026-11")}`],
  ["2025-12-01", "2026-11-30", `${named("2025-12")} to ${named("2026-11")}`],
  ["2026-12-01", "2026-12-09", `${month("2026-12")} 1 to 9, 2026`],
  ["2026-12-05", "2026-12-05", full("2026-12-05")],
  ["2026-11-28", "2026-12-04", `${short("2026-11-28")} to ${full("2026-12-04")}`],
  ["2025-12-28", "2026-01-03", `${full("2025-12-28")} to ${full("2026-01-03")}`],
])("from %s to %s is %s", (from, to, name) => expect(formatPeriod({ from, to })).toBe(name))
