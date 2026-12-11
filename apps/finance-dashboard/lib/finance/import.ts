import { categories, CATEGORIES, SPENDING, type Category } from "@/lib/categories"
import { LOCALE } from "@/lib/config"
import { formatDate, readAmounts } from "@/lib/format"

import { accountOf } from "./balances"
import { daysBetween, isDay } from "./dates"
import { placeIn, wordsOf } from "./names"
import { furthestBack } from "./since"
import { isSpending, nameOf } from "./spending"
import type { State, Transaction } from "./types"

/** A transaction read from a file, before it is added. */
export type ImportedRow = {
  date: string
  description: string
  /** The shop, when the description is what the bank makes of its name. */
  merchant?: string
  category: Category
  amount: number
  note?: string
  /** There is already one like it: the same day, amount and description or shop. */
  duplicate: boolean
}

/** A line that could not be read: which one, what it says, and why. */
export type Problem = { line: number; text: string; reason: string }

export type ImportResult = {
  rows: ImportedRow[]
  problems: Problem[]
  /** Why none of the file could be read. */
  error?: string
}

// ─── The file ───────────────────────────────────────────────────────────────

/** A line of a file, counted from 1, and its cells. */
type Line = { number: number; text: string; cells: string[] }

/** Splits CSV into lines of cells. A quoted cell can hold what goes between two, quotes written twice, and line breaks. */
export function parseCsv(file: string, between = ","): Line[] {
  const source = file.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n")
  const lines: Line[] = []
  let cells: string[] = []
  let cell = ""
  let quoted = false
  let start = 0
  let number = 1
  for (let i = 0; i <= source.length; i++) {
    const char = source[i]
    if (quoted && char !== undefined) {
      if (char !== '"') cell += char
      else if (source[i + 1] === '"') {
        cell += '"'
        i++
      } else quoted = false
    } else if (char === '"' && !cell.trim()) {
      cell = ""
      quoted = true
    } else if (char === between) {
      cells.push(cell)
      cell = ""
    } else if (char === "\n" || char === undefined) {
      cells.push(cell)
      const text = source.slice(start, i)
      if (cells.some((each) => each.trim())) lines.push({ number, text, cells })
      number += text.split("\n").length
      start = i + 1
      cells = []
      cell = ""
    } else cell += char
  }
  return lines
}

/** The names banks give their columns, the best first. `way` says which way the money went, where the amount does not. */
const COLUMNS = {
  date: [
    "date",
    "transaction date",
    "trans date",
    "posted date",
    "post date",
    "posting date",
    "date posted",
    "booking date",
    "started date",
    "completed date",
  ],
  description: [
    "description",
    "transaction description",
    "name description",
    "payee",
    "merchant",
    "name",
    "partner name",
    "counter party",
    "counterparty",
    "details",
    "narrative",
    "memo",
    "reference",
  ],
  amount: ["amount", "transaction amount", "value"],
  out: ["debit", "withdrawal", "withdrawals", "money out", "paid out", "debit amount"],
  in: ["credit", "deposit", "deposits", "money in", "paid in", "credit amount"],
  way: ["debit credit", "credit debit", "dr cr", "cr dr", "transaction type", "type", "transaction"],
  category: ["category"],
  note: ["note", "notes"],
}

type Columns = Record<keyof typeof COLUMNS, number>

/** Where each column is in a line that names them, and -1 for one it does not name. "Amount (USD)" is an amount. */
function columnsIn({ cells }: Line) {
  const names = cells.map((cell) => wordsOf(cell.replace(/\(.*\)/, "")).trim())
  const placeOf = (called: string[]) => called.map((name) => names.indexOf(name)).find((place) => place !== -1) ?? -1
  return Object.fromEntries(Object.entries(COLUMNS).map(([column, called]) => [column, placeOf(called)])) as Columns
}

/** The columns there have to be, and are not. */
const missingFrom = ({ date, description, amount, out, in: into }: Columns) => [
  ...(date === -1 ? ["a date"] : []),
  ...(description === -1 ? ["a description"] : []),
  ...(amount === -1 && out === -1 && into === -1 ? ["an amount"] : []),
]

// ─── Its dates and amounts ──────────────────────────────────────────────────

/** Whether a file writes 31/12/2026 rather than 12/31/2026. One that could be either is read as the locale writes dates. */
function isDayFirst(dates: string[]) {
  const numbers = dates.map((date) => date.split(/[-/.]/).map(Number))
  const isDayIn = (place: number) => numbers.some((each) => each[place] > 12 && each[place] < 32)
  // Nobody puts the month first with points between: 31.12.2026.
  if (isDayIn(0) || dates.some((date) => /^\d\d?\./.test(date))) return true
  const here = new Intl.DateTimeFormat(LOCALE).formatToParts(0).find(({ type }) => type === "day" || type === "month")
  return !isDayIn(1) && here?.type === "day"
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

/** The parts of a date, when it is one: the year, the month and the day. */
function partsOf(text: string, dayFirst: boolean) {
  const named = (name: string) => String(MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1)
  // "2026-12-09"
  const long = /^(\d{4})([-/.]?)(\d{1,2})\2(\d{1,2})(?!\d)/.exec(text)
  if (long) return [long[1], long[3], long[4]]
  // "12/9/26"
  const short = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{4}|\d{2})(?!\d)/.exec(text)
  if (short) return [short[4], short[dayFirst ? 3 : 1], short[dayFirst ? 1 : 3]]
  // "9 Dec 2026"
  const dayNamed = /^(\d{1,2})[ -]([a-z]{3,})\.?[ -](\d{4}|\d{2})(?!\d)/i.exec(text)
  if (dayNamed) return [dayNamed[3], named(dayNamed[2]), dayNamed[1]]
  // "December 9, 2026"
  const monthNamed = /^([a-z]{3,})\.? (\d{1,2}),? (\d{4}|\d{2})(?!\d)/i.exec(text)
  if (monthNamed) return [monthNamed[3], named(monthNamed[1]), monthNamed[2]]
  return null
}

/** An ISO date from one that is written in another way. Null when it is not a day. */
export function readDate(text: string, dayFirst = false) {
  const parts = partsOf(text.trim(), dayFirst)
  if (!parts) return null
  const [year, month, day] = parts
  const date = `${year.padStart(4, "20")}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
  return isDay(date) ? date : null
}

/** The mark a file writes before the cents, where its amounts show which: the comma, in one with "45,10". */
function markIn(amounts: string[]) {
  const shows = (mark: string) => new RegExp(`\\${mark}(\\d{1,2}|\\d{4,})\\D*$`)
  const marks = [".", ","].filter((mark) => amounts.some((amount) => shows(mark).test(amount)))
  return marks.length === 1 ? marks[0] : undefined
}

/** What a bank's amount could mean. "-12.00", "(12.00)", "12.00-" and "12.00 DR" are below zero. */
export function readBankAmounts(text: string, mark?: string) {
  const isOut = /^\(.*\)$|^\D*[-−]|\d[-−]$|\bdr\.?$/i.test(text.trim())
  return readAmounts(text, { mark }).map((amount) => (isOut ? -amount : amount))
}

// ─── What it says ───────────────────────────────────────────────────────────

const same = (a: string, b: string) => wordsOf(a) === wordsOf(b)

/** Whether two rows are from one place, as far as their names say. */
export const isSamePlace = (a: ImportedRow, b: ImportedRow) =>
  placeIn(a.merchant ?? a.description) === placeIn(b.merchant ?? b.description)

/** Finds the last transaction like one a bank describes: called the same, or at a shop whose name is in it. */
function remembering(known: Transaction[]) {
  const called = new Map<string, Transaction>()
  const shops = new Map<string, Transaction>()
  for (const t of [...known].reverse()) {
    for (const name of [t.description, nameOf(t)]) called.set(placeIn(name), t)
    if (isSpending(t)) shops.set(placeIn(nameOf(t)), t)
  }
  // The longest first, so that "Harbor Home" is not taken for a shop called "Harbor". One called "A" is in anything.
  const named = [...shops].filter(([words]) => words.length > 5).sort(([a], [b]) => b.length - a.length)
  return (description: string) => {
    const words = placeIn(description)
    return called.get(words) ?? named.find(([name]) => words.includes(name))?.[1]
  }
}

/** What a bank calls money that goes out, in a column of its own. */
const OUT = /^(debit|deb|dr|withdrawal|purchase)\b/i
/** What it calls a payment to a card. */
const PAYS = /\b(payment|autopay|thank you)\b/i

/** What a description says it is, by words that banks use: "HARBOR PHARMACY 042" is Health. */
function guess(description: string) {
  const words = wordsOf(description)
  const says = (category: Category) => categories[category].banks?.split(", ").some((name) => words.includes(` ${name} `))
  // "Payment, thank you (mobile)" is no phone bill.
  return (["Transfers", "Income", ...SPENDING] as const).find(says)
}

/** Says what something is likely to be, by its description: what the last one like it was or, with none, what its words say. */
export function likelyCategory(known: Transaction[]) {
  const recall = remembering(known)
  return (description: string) => recall(description)?.category ?? guess(description)
}

/**
 * Reads a bank's CSV export, for an account. Its columns are found by their names, and a
 * description that has been seen before, or has a shop's name in it, gets the category that had. So
 * money back from a shop is a refund, not income. Any other is a guess. `isTurned` is for a bank
 * that writes what people spend as above zero.
 */
export function readTransactions(
  file: string,
  state: State,
  { account, isTurned = false }: { account?: string; isTurned?: boolean } = {}
): ImportResult {
  const { transactions: known, today } = state
  const isCard = account !== undefined && accountOf(state, account)?.kind === "credit"
  // Where a comma comes before the cents, something else goes between the cells. And some banks put a
  // few words of their own before the line that names the columns.
  const isHeader = (line: Line) => !missingFrom(columnsIn(line)).length
  const lacks = ([first]: Line[]) => (first ? missingFrom(columnsIn(first)).length : Infinity)
  const ways = [",", ";", "\t"].map((between) => parseCsv(file, between))
  const all = ways.find((lines) => lines.some(isHeader)) ?? ways.sort((a, b) => lacks(a) - lacks(b))[0]
  const header = all.find(isHeader)
  if (!header) {
    const error = all.length
      ? `The first line should name the columns, and there is no column for ${missingFrom(columnsIn(all[0])).join(" or ")}.`
      : "The file is empty."
    return { rows: [], problems: [], error }
  }

  const at = columnsIn(header)
  const lines = all.slice(all.indexOf(header) + 1)
  const cell = ({ cells }: Line, column: keyof Columns) => (cells[at[column]] ?? "").trim()
  const dayFirst = isDayFirst(lines.map((line) => cell(line, "date")))
  const mark = markIn(lines.flatMap((line) => [cell(line, "amount"), cell(line, "out"), cell(line, "in")]))
  const recall = remembering(known)

  const says = (line: Line, words: RegExp) => words.test(cell(line, "way"))
  const isSigned = lines.some((line) => readBankAmounts(cell(line, "amount"), mark).some((amount) => amount < 0))
  const isSaid = !isSigned && lines.some((line) => says(line, OUT))

  /** What a line's amount could be. Banks write money out in a column of its own with or without the minus. */
  function amountsOf(line: Line) {
    const [amounts, out, into] = (["amount", "out", "in"] as const).map((column) => readBankAmounts(cell(line, column), mark))
    const found = amounts.length
      ? amounts.map((amount) => (isSaid && says(line, OUT) ? -amount : amount))
      : [...out.map((amount) => -Math.abs(amount)), ...into.map((amount) => Math.abs(amount))].filter(Boolean)
    return isTurned ? found.map((amount) => -amount) : found
  }

  /** The transaction in a line or, when it cannot be read, why. */
  function read(line: Line, width: number): ImportedRow | string {
    const date = readDate(cell(line, "date"), dayFirst)
    const description = cell(line, "description")
    const [amount, other] = amountsOf(line)
    // Perhaps a comma that should have been in quotes, so what follows it may not be what it seems.
    if (line.cells.slice(width).some((each) => each.trim())) return "It has more values than there are columns."
    if (!date) return "The date could not be read."
    if (date > today) return `The date is after today, ${formatDate(today, "full")}.`
    if (date < furthestBack({ today })) return "The date is more than ten years ago."
    if (!description) return "There is no description."
    if (other !== undefined) return "The amount could mean two things."
    if (amount === undefined) return "The amount could not be read."
    if (amount === 0) return "The amount is zero."

    const like = recall(description)
    const shop = like && isSpending(like) ? nameOf(like) : description
    const named = CATEGORIES.find((category) => same(category, cell(line, "category")))
    const guessed = named ?? like?.category ?? guess(description) ?? "Income"
    // Nothing that goes out is income, and nor is what comes to a card: it pays the card, or is a refund.
    const isIncome = amount > 0 && !isCard
    const category = guessed !== "Income" || isIncome ? guessed : isCard && PAYS.test(description) ? "Transfers" : "Shopping"
    const note = cell(line, "note")
    return {
      date,
      description,
      ...(shop === description ? {} : { merchant: shop }),
      category,
      amount,
      ...(note ? { note } : {}),
      duplicate: known.some((t) => {
        if (t.amount !== amount) return false
        // What paid itself, or was moved, goes by a name and a day that the bank may not have for it.
        if ((t.settles || t.otherSide) && t.account === account && Math.abs(daysBetween(t.date, date)) < 5) return true
        return t.date === date && (nameOf(t) === shop || same(t.description, description))
      }),
    }
  }

  const rows: ImportedRow[] = []
  const problems: Problem[] = []
  for (const line of lines) {
    const row = read(line, header.cells.length)
    if (typeof row === "string") problems.push({ line: line.number, text: line.text, reason: row })
    else rows.push(row)
  }
  return { rows, problems }
}
