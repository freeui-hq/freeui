import type { Category } from "@/lib/categories"
import { addDays, dayNumber, dateOf, dayOfMonth, isWeekend, monthOf, weekdayOf } from "@/lib/finance/dates"
import type { Account, Recurring, Transaction } from "@/lib/finance/types"

/*
 * A year of Amara Mensah's money, from December 1, 2025 to December 9, 2026. The transactions are
 * the source: every balance, total and chart in the app is worked out from them, so the pages
 * always agree. The numbers come from a seeded generator and plain arithmetic, so every machine
 * writes the same ledger to the cent.
 */

export const SINCE = "2025-12-01"
export const TODAY = "2026-12-09"

export const accounts: Account[] = [
  { id: "checking", name: "Everyday checking", kind: "checking", last4: "2210", institution: "Halcyon", opened: "2019-03-14", opening: 4180.35 },
  { id: "savings", name: "Rainy day savings", kind: "savings", last4: "9034", institution: "Halcyon", opened: "2020-01-06", opening: 9412.8, rate: 0.042 },
  // It owed for what was bought since its last payment.
  { id: "card", name: "Halcyon card", kind: "credit", last4: "4821", institution: "Halcyon", opened: "2021-09-20", opening: -612.4, limit: 8000 },
  { id: "brokerage", name: "Brokerage", kind: "brokerage", last4: "5517", institution: "Halcyon Invest", opened: "2022-05-02", opening: 0 },
]

const SALARY = 2650
const TO_SAVINGS = 1200
/** A month's interest on savings: 4.2% a year. */
const SAVINGS_RATE = 0.0035

/** The power bill follows the seasons. */
const POWER: Record<string, number> = {
  "2025-12": 118.4,
  "2026-01": 131.2,
  "2026-02": 124.65,
  "2026-03": 102.3,
  "2026-04": 86.9,
  "2026-05": 74.15,
  "2026-06": 81.6,
  "2026-07": 97.85,
  "2026-08": 104.2,
  "2026-09": 88.4,
  "2026-10": 79.65,
  "2026-11": 88.12,
  "2026-12": 96.4,
}

/** Everything that comes every month. Pay comes twice, on the 1st and the 15th. */
export const recurring: Recurring[] = [
  { id: "rent", name: "Rent", merchant: "Cedar Lane Apartments", kind: "bill", category: "Housing", account: "checking", day: 1, amount: 2150, autopay: true },
  { id: "power", name: "Brightwater Utilities", aka: "power, electric, electricity, energy", kind: "bill", category: "Bills", account: "checking", day: 3, amount: 105, amounts: POWER, autopay: false },
  { id: "gym", name: "Kestrel Fitness", aka: "gym", kind: "bill", category: "Health", account: "checking", day: 7, amount: 39, autopay: true },
  { id: "transit", name: "Northline Transit", kind: "bill", category: "Transport", account: "card", day: 10, amount: 98, autopay: true },
  { id: "internet", name: "Harbor Fiber", aka: "internet, wifi, broadband", kind: "bill", category: "Bills", account: "checking", day: 12, amount: 65, autopay: true },
  { id: "insurance", name: "Seabright Insurance", aka: "insurance", kind: "bill", category: "Bills", account: "checking", day: 14, amount: 128, autopay: true },
  { id: "tv", name: "Lumio TV", aka: "tv", kind: "subscription", category: "Subscriptions", account: "card", day: 18, amount: 15.99, autopay: true },
  { id: "music", name: "Cadence Music", aka: "music", kind: "subscription", category: "Subscriptions", account: "card", day: 24, amount: 10.99, autopay: true },
  { id: "phone", name: "Orbit Mobile", aka: "phone, mobile", kind: "bill", category: "Bills", account: "checking", day: 28, amount: 45, autopay: false },
  { id: "pay-1", name: "Salary", merchant: "Fernhill", kind: "income", category: "Income", account: "checking", day: 1, amount: SALARY, autopay: true },
  { id: "pay-2", name: "Salary", merchant: "Fernhill", kind: "income", category: "Income", account: "checking", day: 15, amount: SALARY, autopay: true },
  { id: "save", name: "Transfer to savings", kind: "transfer", category: "Transfers", account: "checking", to: "savings", day: 2, amount: TO_SAVINGS, autopay: true },
  { id: "card", name: "Halcyon card payment", kind: "transfer", category: "Transfers", account: "checking", to: "card", day: 20, amount: 0, autopay: true },
]

/** The order the ledger posts a day's bills in, checking's before the card's. */
const CHECKING_BILLS = recurring.filter((item) => item.kind === "bill" && item.account === "checking")
const CARD_CHARGES = recurring.filter((item) => item.account === "card")

type Draft = Omit<Transaction, "id" | "status">

/** Transactions are numbered in the order they are posted. */
const idOf = (i: number) => `txn-${String(i + 1).padStart(4, "0")}`

/** Things that happened once: a bonus, trips, the dentist, Black Friday, a refund. */
const EVENTS: Draft[] = [
  { date: "2025-12-12", description: "Pinewood Books", category: "Shopping", account: "card", amount: -86.4, note: "Presents for Kofi and Ines." },
  { date: "2025-12-15", description: "Linden & Co", category: "Shopping", account: "card", amount: -142.75, note: "Presents for the family." },
  { date: "2025-12-19", description: "Skylark Air", category: "Travel", account: "card", amount: -412.8, note: "Flights home for the holidays." },
  { date: "2026-02-14", description: "Maple & Rye", category: "Dining", account: "card", amount: -96.5 },
  { date: "2026-03-13", description: "Annual bonus", merchant: "Fernhill", category: "Income", account: "checking", amount: 4000 },
  { date: "2026-04-22", description: "Harbor Home", category: "Shopping", account: "card", amount: -318.6, note: "A desk for the spare room." },
  { date: "2026-06-12", description: "Skylark Air", category: "Travel", account: "card", amount: -486.2, note: "Flights for the coast in July." },
  { date: "2026-07-18", description: "Seaview Lodge", category: "Travel", account: "card", amount: -712, note: "Four nights by the sea." },
  { date: "2026-07-21", description: "Tidepool Kitchen", category: "Dining", account: "card", amount: -64.3 },
  { date: "2026-09-04", description: "Pinewood Books", category: "Shopping", account: "card", amount: -54.2 },
  { date: "2026-10-06", description: "Brightsmile Dental", category: "Health", account: "card", amount: -640, note: "Two fillings. Insurance should pay back half." },
  { date: "2026-11-12", description: "Skylark Air", category: "Travel", account: "card", amount: -586.4, note: "Flights home for Christmas." },
  { date: "2026-11-14", description: "Northpeak Outfitters", category: "Shopping", account: "card", amount: -148 },
  { date: "2026-11-21", description: "Rain jacket refund", merchant: "Northpeak Outfitters", category: "Shopping", account: "card", amount: 148, note: "Too small. Ordering a medium instead." },
  { date: "2026-11-25", description: "Juniper Market", category: "Groceries", account: "card", amount: -131.09, note: "Thanksgiving groceries. Split with Hana, she owes $65." },
  { date: "2026-11-27", description: "Harbor Home", category: "Shopping", account: "card", amount: -264.5, note: "Black Friday: a lamp and new bedding." },
  { date: "2026-11-28", description: "Northpeak Outfitters", category: "Shopping", account: "card", amount: -156, note: "The rain jacket, in a medium." },
  { date: "2026-12-08", description: "Pinewood Books", category: "Shopping", account: "card", amount: -23.99, note: "A birthday present for Lena." },
  { date: "2026-12-09", description: "Lantern Coffee", category: "Dining", account: "card", amount: -5.75 },
]

/** The debit card went missing on December 6 and is frozen, so the gym could not charge it the next day. */
const FROZEN_FROM = "2026-12-06"

const cents = (n: number) => Math.round(n * 100) / 100

/** A seeded random number generator, so every machine draws the same year. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DINNER = ["Saffron House", "Maple & Rye", "Café Mirabel", "Little Fig"]
const SHOPS = ["Pinewood Books", "Northpeak Outfitters", "Harbor Home", "Linden & Co"]

/** Everyday spending on the card, drawn the same way for every day of the year. */
function everyday(date: string, random: () => number): Draft[] {
  const weekday = weekdayOf(date)
  const drafts: Draft[] = []
  const spend = (description: string, category: Category, min: number, max: number) =>
    drafts.push({ date, description, category, account: "card", amount: -cents(min + (max - min) * random()) })
  const pick = (names: string[]) => names[Math.floor(random() * names.length)]!

  if (weekday === 6) spend("Juniper Market", "Groceries", 68, 132)
  if (weekday === 3 && random() < 0.5) spend("Fieldstone Market", "Groceries", 16, 44)
  if (weekday >= 1 && weekday <= 5 && random() < 0.3) spend("Lantern Coffee", "Dining", 4.5, 7.25)
  if ((weekday === 5 || weekday === 6) && random() < 0.5) spend(pick(DINNER), "Dining", 24, 72)
  if (weekday === 0 && random() < 0.25) spend("Café Mirabel", "Dining", 18, 36)
  if (random() < 0.05) spend("Cove Cabs", "Transport", 11, 29)
  if (random() < 0.04) spend(pick(SHOPS), "Shopping", 16, 110)
  if (random() < 0.03) spend("Harbor Pharmacy", "Health", 8, 32)
  return drafts
}

/** Pay lands on the 1st and the 15th, or the Monday after when that is a weekend. */
function payday(date: string): "pay-1" | "pay-2" | null {
  if (isWeekend(date)) return null
  const day = dayOfMonth(date)
  const late = weekdayOf(date) === 1 ? [day - 1, day - 2] : []
  if ([day, ...late].includes(1)) return "pay-1"
  if ([day, ...late].includes(15)) return "pay-2"
  return null
}

/**
 * Every transaction from the first day to today, oldest first. The card is paid in full on the 20th,
 * and savings earn interest on the last day of the month.
 */
function runLedger(): Draft[] {
  const random = seeded(20261209)
  const balances = Object.fromEntries(accounts.map((account) => [account.id, account.opening]))
  const drafts: Draft[] = []
  const post = (draft: Draft) => {
    drafts.push(draft)
    balances[draft.account] = cents((balances[draft.account] ?? 0) + draft.amount)
  }
  /** Moves money from one account to another, with a transaction on each side. */
  const move = (out: Draft, into: Draft) => {
    const i = drafts.length
    post({ ...out, otherSide: idOf(i + 1) })
    post({ ...into, otherSide: idOf(i) })
  }

  for (let n = dayNumber(SINCE); n <= dayNumber(TODAY); n++) {
    const date = dateOf(n)
    const month = monthOf(date)
    const day = dayOfMonth(date)

    const pay = payday(date)
    if (pay) post({ date, description: "Salary", merchant: "Fernhill", category: "Income", account: "checking", amount: SALARY, settles: `${pay}:${month}` })
    for (const item of CHECKING_BILLS) {
      if (item.day !== day || (item.id === "gym" && date >= FROZEN_FROM)) continue
      post({
        date,
        description: item.name,
        ...(item.merchant ? { merchant: item.merchant } : {}),
        category: item.category,
        account: item.account,
        amount: -(item.amounts?.[month] ?? item.amount),
        settles: `${item.id}:${month}`,
      })
    }
    if (day === 2) {
      move(
        { date, description: "Transfer to savings", category: "Transfers", account: "checking", amount: -TO_SAVINGS, settles: `save:${month}` },
        { date, description: "Transfer from checking", category: "Transfers", account: "savings", amount: TO_SAVINGS }
      )
    }
    for (const item of CARD_CHARGES) {
      if (item.day !== day) continue
      post({
        date,
        description: item.name,
        category: item.category,
        ...(item.id === "transit" ? { note: "Monthly pass." } : {}),
        account: item.account,
        amount: -item.amount,
        settles: `${item.id}:${month}`,
      })
    }
    if (day === 20 && balances.card! < 0) {
      const owed = -balances.card!
      move(
        { date, description: "Halcyon card payment", category: "Transfers", account: "checking", amount: -owed, settles: `card:${month}` },
        { date, description: "Payment received", category: "Transfers", account: "card", amount: owed }
      )
    }
    for (const event of EVENTS) if (event.date === date) post(event)
    for (const draft of everyday(date, random)) post(draft)
    if (dayOfMonth(dateOf(n + 1)) === 1) {
      post({ date, description: "Savings interest", category: "Income", account: "savings", amount: cents(balances.savings! * SAVINGS_RATE) })
    }
  }
  return drafts
}

/** Card charges from the last two days are still pending. */
const pendingFrom = addDays(TODAY, -1)

/** Every transaction, newest first. */
export const transactions: Transaction[] = runLedger()
  .map(
    (draft, i): Transaction => ({
      id: idOf(i),
      ...draft,
      status: draft.account === "card" && draft.amount < 0 && draft.date >= pendingFrom ? "pending" : "posted",
    })
  )
  .reverse()
