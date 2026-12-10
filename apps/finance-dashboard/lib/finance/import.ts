import { TODAY } from "@/lib/config"

import { FIRST_DAY } from "./sample/ledger"
import type { Transaction } from "./types"

/** A transaction read from a file, before it is added. */
export type ImportedRow = {
  date: string
  description: string
  category: string
  amount: number
  note?: string
  /** There is already one like it: the same day, amount and description. */
  duplicate: boolean
}

export type ImportResult = {
  rows: ImportedRow[]
  /** Lines that could not be read, counted from 1, and why. */
  problems: { line: number; reason: string }[]
  /** Why none of the file could be read. */
  error?: string
}

/** Splits CSV into rows of cells. A quoted cell can hold commas, quotes written twice, and line breaks. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  const endRow = () => {
    row.push(cell)
    if (row.some((each) => each.trim())) rows.push(row)
    row = []
    cell = ""
  }
  const source = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n")
  for (let i = 0; i < source.length; i++) {
    const char = source[i]!
    if (quoted) {
      if (char !== '"') cell += char
      else if (source[i + 1] === '"') {
        cell += '"'
        i++
      } else quoted = false
    } else if (char === '"' && !cell) quoted = true
    else if (char === ",") {
      row.push(cell)
      cell = ""
    } else if (char === "\n") endRow()
    else cell += char
  }
  endRow()
  return rows
}

/** The names banks give their columns. */
const COLUMNS = {
  date: ["date", "transaction date", "posted date", "posting date", "date posted"],
  description: ["description", "payee", "merchant", "name", "details", "narrative", "memo"],
  amount: ["amount", "transaction amount", "value"],
  out: ["debit", "withdrawal", "withdrawals", "money out", "paid out", "debit amount"],
  in: ["credit", "deposit", "deposits", "money in", "paid in", "credit amount"],
  category: ["category"],
  note: ["note", "notes"],
}

/** "$1,234.50", "-12.00", "(12.00)" and "12.00-" as numbers. Null when it is not an amount. */
export function readAmount(text: string) {
  const trimmed = text.trim().replace("−", "-")
  if (!trimmed) return null
  const negative = /^\(.*\)$/.test(trimmed) || trimmed.startsWith("-") || trimmed.endsWith("-")
  const digits = trimmed.replace(/[^\d.]/g, "")
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(digits)) return null
  const amount = Math.round(Number(digits) * 100) / 100
  return negative ? -amount : amount
}

/** Whether a file writes 31/12/2026 rather than 12/31/2026. Files that could be either are read the American way. */
const isDayFirst = (dates: string[]) => dates.some((date) => Number(/^(\d{1,2})[/.-]/.exec(date.trim())?.[1]) > 12)

/** An ISO date from "2026-12-09" or "12/9/2026". Null when it is not a day. */
export function readDate(text: string, dayFirst = false) {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(text.trim())
  const slashed = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text.trim())
  const [year, month, day] = iso
    ? [iso[1]!, iso[2]!, iso[3]!]
    : slashed
      ? [slashed[3]!, slashed[dayFirst ? 2 : 1]!, slashed[dayFirst ? 1 : 2]!]
      : []
  if (!year || !month || !day) return null
  const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
  // February 30 reads as March 2, so a day that does not come back the same is not one.
  const time = Date.parse(date)
  return Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== date ? null : date
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/**
 * Reads a bank's CSV export. The columns are found by their names, and a description that has been
 * seen before gets the category it had then.
 */
export function readTransactions(text: string, known: Transaction[], categories: string[]): ImportResult {
  const [header, ...lines] = parseCsv(text)
  if (!header) return { rows: [], problems: [], error: "The file is empty." }

  const names = header.map((cell) => cell.trim().toLowerCase())
  const column = (key: keyof typeof COLUMNS) => {
    for (const name of COLUMNS[key]) {
      const index = names.indexOf(name)
      if (index !== -1) return index
    }
    return -1
  }
  const at = {
    date: column("date"),
    description: column("description"),
    amount: column("amount"),
    out: column("out"),
    in: column("in"),
    category: column("category"),
    note: column("note"),
  }
  const missing = [
    at.date === -1 ? "a date" : "",
    at.description === -1 ? "a description" : "",
    at.amount === -1 && at.out === -1 && at.in === -1 ? "an amount" : "",
  ].filter(Boolean)
  if (missing.length) {
    return {
      rows: [],
      problems: [],
      error: `The first line should name the columns, and there is no column for ${missing.join(" or ")}.`,
    }
  }

  const cell = (line: string[], index: number) => (index === -1 ? "" : (line[index] ?? "").trim())
  const dayFirst = isDayFirst(lines.map((line) => cell(line, at.date)))
  const rows: ImportedRow[] = []
  const problems: ImportResult["problems"] = []

  lines.forEach((line, index) => {
    const date = readDate(cell(line, at.date), dayFirst)
    const description = cell(line, at.description)
    const out = readAmount(cell(line, at.out))
    const into = readAmount(cell(line, at.in))
    // Banks write money out in its own column with or without the minus.
    const amount = readAmount(cell(line, at.amount)) ?? (out ? -Math.abs(out) : into ? Math.abs(into) : null)

    const reason = !date
      ? "The date could not be read."
      : date > TODAY
        ? "The date is in the future."
        : date < FIRST_DAY
          ? "The date is before your first transaction."
          : !description
            ? "There is no description."
            : !amount
              ? "The amount could not be read."
              : null
    if (reason || !date || !amount) {
      // Two lines down: one for the header, one because people count from 1.
      problems.push({ line: index + 2, reason: reason ?? "The line could not be read." })
      return
    }

    const named = categories.find((category) => same(category, cell(line, at.category)))
    const before = known.find((t) => same(t.description, description) || (t.merchant !== undefined && same(t.merchant, description)))
    const note = cell(line, at.note)
    rows.push({
      date,
      description,
      category: named ?? before?.category ?? (amount > 0 ? "Income" : "Shopping"),
      amount,
      ...(note ? { note } : {}),
      duplicate: known.some((t) => t.date === date && t.amount === amount && same(t.description, description)),
    })
  })
  return { rows, problems }
}
