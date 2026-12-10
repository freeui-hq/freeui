import { describe, expect, test } from "vitest"

import { CATEGORIES } from "@/lib/categories"
import { parseCsv, readAmount, readDate, readTransactions } from "@/lib/finance/import"
import { sample } from "@/lib/finance/sample"

const read = (text: string) => readTransactions(text, sample.transactions, CATEGORIES)

describe("CSV", () => {
  test("quoted cells hold commas, quotes and line breaks", () => {
    expect(parseCsv('a,b\r\n"1,2","say ""hi""\nthere"\n')).toEqual([
      ["a", "b"],
      ["1,2", 'say "hi"\nthere'],
    ])
  })
  test("blank lines and a byte order mark are skipped", () => {
    expect(parseCsv("﻿a,b\n\n,\n1,2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ])
  })
})

describe("amounts and dates", () => {
  test.each([
    ["$1,234.50", 1234.5],
    ["-12", -12],
    ["(12.00)", -12],
    ["12.00-", -12],
    ["−5.75", -5.75],
    [".5", 0.5],
    ["", null],
    ["abc", null],
    ["1.2.3", null],
  ])("%s is %s", (text, amount) => expect(readAmount(text)).toBe(amount))

  test.each([
    ["2026-12-09", false, "2026-12-09"],
    ["12/9/2026", false, "2026-12-09"],
    ["9/12/2026", true, "2026-12-09"],
    ["2026-02-30", false, null],
    ["13/1/2026", false, null],
    ["soon", false, null],
  ])("%s is %s", (text, dayFirst, date) => expect(readDate(text, dayFirst)).toBe(date))
})

describe("a bank's export", () => {
  test("one amount column, with categories learned from before", () => {
    const { rows, problems } = read("Date,Description,Amount\n2026-12-05,Lantern Coffee,-4.20\n12/6/2026,Somewhere new,-30.00\n2026-12-07,Fernhill,100")
    expect(problems).toEqual([])
    expect(rows.map(({ date, category, amount }) => [date, category, amount])).toEqual([
      ["2026-12-05", "Dining", -4.2],
      ["2026-12-06", "Shopping", -30],
      ["2026-12-07", "Income", 100],
    ])
  })
  test("separate columns for money out and in", () => {
    const { rows } = read("Posting Date,Payee,Debit,Credit\n2026-12-05,Juniper Market,54.10,\n2026-12-06,Refund,,20.00")
    expect(rows.map((row) => row.amount)).toEqual([-54.1, 20])
  })
  test("a day over 12 in front makes the whole file day first", () => {
    const { rows } = read("Date,Description,Amount\n05/12/2026,A,-1\n25/11/2026,B,-1")
    expect(rows.map((row) => row.date)).toEqual(["2026-12-05", "2026-11-25"])
  })
  test("ones already here are marked", () => {
    const [first] = sample.transactions
    const { rows } = read(`Date,Description,Amount\n${first!.date},${first!.description},${first!.amount}`)
    expect(rows[0]!.duplicate).toBe(true)
  })
  test("lines that cannot be read say which and why", () => {
    const { rows, problems } = read("Date,Description,Amount\nsoon,A,-1\n2026-12-05,,-1\n2026-12-05,C,x\n2027-01-01,D,-1\n2020-01-01,E,-1\n2026-12-05,F,-1")
    expect(rows).toHaveLength(1)
    expect(problems.map((problem) => problem.line)).toEqual([2, 3, 4, 5, 6])
  })
  test("a file with no header says what is missing", () => {
    expect(read("2026-12-05,Lantern Coffee,-4.20").error).toContain("a date or a description or an amount")
    expect(read("").error).toBe("The file is empty.")
  })
  test("the table's own export comes back as it was", () => {
    const { rows } = read("Date,Description,Merchant,Category,Account,Amount,Currency,Status,Note\n2026-11-25,Juniper Market,,Groceries,Halcyon card,-131.09,USD,Posted,\"Thanksgiving groceries. Split with Hana, she owes $65.\"")
    expect(rows[0]).toMatchObject({ category: "Groceries", amount: -131.09, note: "Thanksgiving groceries. Split with Hana, she owes $65.", duplicate: true })
  })
})
