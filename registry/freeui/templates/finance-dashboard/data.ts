import type { Account, PaymentCard } from "@/registry/freeui/blocks/accounts-overview"
import type { Budget } from "@/registry/freeui/blocks/budget-progress"
import type { CashFlowMonth } from "@/registry/freeui/blocks/cash-flow-chart"
import type { ShellNotification, ShellUser } from "@/registry/freeui/blocks/dashboard-shell"
import type { Holding } from "@/registry/freeui/blocks/holdings-table"
import type { AssetClass } from "@/registry/freeui/blocks/portfolio-performance"
import type { SpendingCategory } from "@/registry/freeui/blocks/spending-breakdown"
import type { StatCard } from "@/registry/freeui/blocks/stat-cards"
import type { Transaction } from "@/registry/freeui/blocks/transactions-table"
import type { Bill } from "@/registry/freeui/blocks/upcoming-bills"
import type { WatchItem } from "@/registry/freeui/blocks/watchlist"
import type { TimePoint } from "@/registry/freeui/ui/area-chart"

/*
 * Halcyon's sample data: a year of Amara Mensah's money, from December 1, 2025 to today. The
 * transactions and the daily prices are the source; every balance, total and chart on the pages is
 * worked out from them below, so the pages always agree. To use your own data, fetch transactions,
 * accounts and holdings from your API in the pages and keep these shapes.
 *
 * Only plain arithmetic is used, so the server and every browser work out the same cents.
 */

/** The day the dashboard shows. Anything that counts back, such as "a month ago", counts from it. */
export const today = "2026-12-09"

export const user: ShellUser = {
  name: "Amara Mensah",
  email: "amara.mensah@example.com",
  image: "/images/people/amara-mensah.webp",
}

const FIRST_DAY = "2025-12-01"
const DAY = 86_400_000

/** Days since 1970-01-01 for an ISO date, and back. */
const dayOf = (iso: string) => Date.parse(iso) / DAY
const isoOf = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)
const cents = (n: number) => Math.round(n * 100) / 100
const sum = (values: number[]) => cents(values.reduce((total, value) => total + value, 0))
const monthName = (month: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" }).format(Date.parse(`${month}-01`))

const thisMonth = today.slice(0, 7)
const lastDayOfLastMonth = isoOf(dayOf(`${thisMonth}-01`) - 1)
/** The last whole month, which the overview and the budgets look back on, and the one before it. */
const lastMonth = lastDayOfLastMonth.slice(0, 7)
const monthBefore = isoOf(dayOf(`${lastMonth}-01`) - 1).slice(0, 7)
export const period = { month: lastMonth, label: monthName(lastMonth), previousLabel: monthName(monthBefore) }

/** The same day a month back, for "vs a month ago", or the last day of that month when it is shorter. */
const monthAgo = today.slice(8) < lastDayOfLastMonth.slice(8) ? `${lastMonth}-${today.slice(8)}` : lastDayOfLastMonth

/** "Today", "Yesterday", "3 days ago" or "Dec 1", counted back from today. */
function ago(date: string) {
  const days = dayOf(today) - dayOf(date)
  if (days === 0) return "Today"
  if (days === 1) return "Yesterday"
  if (days < 7) return `${days} days ago`
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(Date.parse(date))
}

/** A seeded random number generator, so the server and every browser draw the same year. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ─── Accounts ───────────────────────────────────────────────────────────────

const CHECKING = "Everyday checking"
const SAVINGS = "Rainy day savings"
const CARD = "Halcyon card"
const BROKERAGE = "Brokerage"
const CARD_LIMIT = 8000

/** What the cash accounts held the night before the first day. The card owed for what was bought since its last payment. */
const OPENING = { [CHECKING]: 4180.35, [SAVINGS]: 9412.8, [CARD]: -612.4 }

// ─── Transactions ───────────────────────────────────────────────────────────

type Draft = Omit<Transaction, "id" | "status">

const SALARY = 2650
const TO_SAVINGS = 1200
/** A month's interest on savings: 4.2% a year. */
const SAVINGS_RATE = 0.0035

/** Bills that come every month on the same day, paid from checking. Upcoming Bills lists them too. */
const MONTHLY_BILLS = [
  { id: "rent", name: "Rent", merchant: "Cedar Lane Apartments", category: "Housing", day: 1, autopay: true },
  { id: "power", name: "Brightwater Utilities", category: "Bills", day: 3, autopay: false },
  { id: "gym", name: "Kestrel Fitness", category: "Health", day: 7, autopay: true },
  { id: "internet", name: "Harbor Fiber", category: "Bills", day: 12, autopay: true },
  { id: "insurance", name: "Seabright Insurance", category: "Bills", day: 14, autopay: true },
  { id: "phone", name: "Orbit Mobile", category: "Bills", day: 28, autopay: false },
] as const

type BillId = (typeof MONTHLY_BILLS)[number]["id"]

/** Each bill's amount in a month, by "2026-03". The power bill follows the seasons. */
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
const billAmount = (id: BillId, month: string) =>
  ({ rent: 2150, power: POWER[month] ?? 90, gym: 39, internet: 65, insurance: 128, phone: 45 })[id]

/** Charges on the card every month: day of the month, what, category and amount. */
const CARD_MONTHLY = [
  { day: 10, description: "Northline Transit", category: "Transport", amount: 98, note: "Monthly pass." },
  { day: 18, description: "Lumio TV", category: "Subscriptions", amount: 15.99 },
  { day: 24, description: "Cadence Music", category: "Subscriptions", amount: 10.99 },
]

/** Things that happened once: a bonus, trips, the dentist, Black Friday, a refund. */
const EVENTS: Draft[] = [
  { date: "2025-12-12", description: "Pinewood Books", category: "Shopping", account: CARD, amount: -86.4, note: "Presents for Kofi and Ines." },
  { date: "2025-12-15", description: "Linden & Co", category: "Shopping", account: CARD, amount: -142.75, note: "Presents for the family." },
  { date: "2025-12-19", description: "Skylark Air", category: "Travel", account: CARD, amount: -412.8, note: "Flights home for the holidays." },
  { date: "2026-02-14", description: "Maple & Rye", category: "Dining", account: CARD, amount: -96.5 },
  { date: "2026-03-13", description: "Annual bonus", merchant: "Fernhill", category: "Income", account: CHECKING, amount: 4000 },
  { date: "2026-04-22", description: "Harbor Home", category: "Shopping", account: CARD, amount: -318.6, note: "A desk for the spare room." },
  { date: "2026-06-12", description: "Skylark Air", category: "Travel", account: CARD, amount: -486.2, note: "Flights for the coast in July." },
  { date: "2026-07-18", description: "Seaview Lodge", category: "Travel", account: CARD, amount: -712, note: "Four nights by the sea." },
  { date: "2026-07-21", description: "Tidepool Kitchen", category: "Dining", account: CARD, amount: -64.3 },
  { date: "2026-09-04", description: "Pinewood Books", category: "Shopping", account: CARD, amount: -54.2 },
  { date: "2026-10-06", description: "Brightsmile Dental", category: "Health", account: CARD, amount: -640, note: "Two fillings. Insurance should pay back half." },
  { date: "2026-11-12", description: "Skylark Air", category: "Travel", account: CARD, amount: -586.4, note: "Flights home for Christmas." },
  { date: "2026-11-14", description: "Northpeak Outfitters", category: "Shopping", account: CARD, amount: -148 },
  { date: "2026-11-21", description: "Rain jacket refund", merchant: "Northpeak Outfitters", category: "Shopping", account: CARD, amount: 148, note: "Too small. Ordering a medium instead." },
  { date: "2026-11-25", description: "Juniper Market", category: "Groceries", account: CARD, amount: -131.09, note: "Thanksgiving groceries. Split with Hana, she owes $65." },
  { date: "2026-11-27", description: "Harbor Home", category: "Shopping", account: CARD, amount: -264.5, note: "Black Friday: a lamp and new bedding." },
  { date: "2026-11-28", description: "Northpeak Outfitters", category: "Shopping", account: CARD, amount: -156, note: "The rain jacket, in a medium." },
  { date: "2026-12-08", description: "Pinewood Books", category: "Shopping", account: CARD, amount: -23.99, note: "A birthday present for Lena." },
  { date: "2026-12-09", description: "Lantern Coffee", category: "Dining", account: CARD, amount: -5.75 },
]

/** The debit card went missing on December 6 and is frozen, so the gym could not charge it the next day. */
const FROZEN_FROM = "2026-12-06"

const DINNER = ["Saffron House", "Maple & Rye", "Café Mirabel", "Little Fig"]
const SHOPS = ["Pinewood Books", "Northpeak Outfitters", "Harbor Home", "Linden & Co"]

/** Everyday spending on the card, drawn the same way for every day of the year. */
function everyday(date: string, weekday: number, random: () => number): Draft[] {
  const drafts: Draft[] = []
  const spend = (description: string, category: string, min: number, max: number) =>
    drafts.push({ date, description, category, account: CARD, amount: -cents(min + (max - min) * random()) })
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

const isWeekend = (day: number) => [0, 6].includes(new Date(day * DAY).getUTCDay())

/** Pay lands on the 1st and the 15th, or the Monday after when that is a weekend. */
function isPayday(day: number) {
  const dayOfMonth = Number(isoOf(day).slice(8))
  const due = (d: number) => d === 1 || d === 15
  if (isWeekend(day)) return false
  return due(dayOfMonth) || (new Date(day * DAY).getUTCDay() === 1 && (due(dayOfMonth - 1) || due(dayOfMonth - 2)))
}

/**
 * The ledger: every day from the first to today, in order, with each account's balance at the end
 * of the day. The card is paid in full on the 20th, and savings earn interest on the last day.
 */
function runLedger() {
  const random = seeded(20261209)
  const balances: Record<string, number> = { ...OPENING }
  const drafts: Draft[] = []
  const closes = new Map<string, Record<string, number>>()
  const post = (draft: Draft) => {
    drafts.push(draft)
    balances[draft.account] = cents(balances[draft.account]! + draft.amount)
  }

  for (let day = dayOf(FIRST_DAY); day <= dayOf(today); day++) {
    const date = isoOf(day)
    const month = date.slice(0, 7)
    const dayOfMonth = Number(date.slice(8))

    if (isPayday(day)) post({ date, description: "Salary", merchant: "Fernhill", category: "Income", account: CHECKING, amount: SALARY })
    for (const bill of MONTHLY_BILLS) {
      if (bill.day !== dayOfMonth || (bill.id === "gym" && date >= FROZEN_FROM)) continue
      post({
        date,
        description: bill.name,
        ...("merchant" in bill ? { merchant: bill.merchant } : {}),
        category: bill.category,
        account: CHECKING,
        amount: -billAmount(bill.id, month),
      })
    }
    if (dayOfMonth === 2) {
      post({ date, description: "Transfer to savings", category: "Transfers", account: CHECKING, amount: -TO_SAVINGS })
      post({ date, description: "Transfer from checking", category: "Transfers", account: SAVINGS, amount: TO_SAVINGS })
    }
    for (const charge of CARD_MONTHLY) {
      if (charge.day === dayOfMonth) post({ ...charge, date, account: CARD, amount: -charge.amount })
    }
    if (dayOfMonth === 20 && balances[CARD]! < 0) {
      const owed = -balances[CARD]!
      post({ date, description: "Halcyon card payment", category: "Transfers", account: CHECKING, amount: -owed })
      post({ date, description: "Payment received", category: "Transfers", account: CARD, amount: owed })
    }
    for (const event of EVENTS) if (event.date === date) post(event)
    for (const draft of everyday(date, new Date(day * DAY).getUTCDay(), random)) post(draft)
    if (isoOf(day + 1).endsWith("-01")) {
      post({
        date,
        description: "Savings interest",
        category: "Income",
        account: SAVINGS,
        amount: cents(balances[SAVINGS]! * SAVINGS_RATE),
      })
    }
    closes.set(date, { ...balances })
  }
  return { drafts, balances, closes }
}

const ledger = runLedger()

/** An account's balance at the end of a day. */
const balanceOn = (date: string, account: string) => ledger.closes.get(date)![account]!
const cashOn = (date: string) => cents(balanceOn(date, CHECKING) + balanceOn(date, SAVINGS))
const owedOn = (date: string) => -balanceOn(date, CARD)

/** Card charges from the last two days are still pending. */
const pendingFrom = isoOf(dayOf(today) - 1)

/** Every transaction, newest first. */
export const transactions: Transaction[] = ledger.drafts
  .map(
    (draft, i): Transaction => ({
      id: `txn-${String(i + 1).padStart(4, "0")}`,
      ...draft,
      status: draft.account === CARD && draft.amount < 0 && draft.date >= pendingFrom ? "pending" : "posted",
    })
  )
  .reverse()

export const pendingCount = transactions.filter((t) => t.status === "pending").length

// ─── Months: cash flow, spending and budgets ────────────────────────────────

const isSpending = (t: Transaction) => t.category !== "Income" && t.category !== "Transfers"
const inMonth = (month: string) => transactions.filter((t) => t.date.startsWith(month))
/** What transactions cost: purchases less refunds. Subtracting from 0 keeps an empty month from reading -$0.00. */
const costOf = (rows: Transaction[]) => cents(0 - sum(rows.map((t) => t.amount)))

/** Money in and out by month, for every whole month in the ledger, oldest first. Transfers between accounts are neither. */
export const cashFlow: CashFlowMonth[] = [...new Set(transactions.map((t) => t.date.slice(0, 7)))]
  .filter((month) => month < thisMonth)
  .sort()
  .map((month) => {
    const rows = inMonth(month)
    return {
      month,
      income: sum(rows.filter((t) => t.category === "Income").map((t) => t.amount)),
      spending: costOf(rows.filter(isSpending)),
    }
  })

/** Spending categories, in the order budgets list them. */
const CATEGORIES = ["Housing", "Groceries", "Dining", "Transport", "Shopping", "Travel", "Bills", "Health", "Subscriptions"]

const spentIn = (month: string, category: string) => costOf(inMonth(month).filter((t) => t.category === category))

/** Last month by category, with the month before for the change. */
export const spending: SpendingCategory[] = CATEGORIES.map((category) => ({
  id: category.toLowerCase(),
  label: category,
  amount: spentIn(lastMonth, category),
  previous: spentIn(monthBefore, category),
})).filter((category) => category.amount > 0 || (category.previous ?? 0) > 0)

/** Monthly limits. Last month, Black Friday and flights home took shopping and travel past theirs. */
const LIMITS: Record<string, number> = {
  Housing: 2150,
  Groceries: 650,
  Dining: 380,
  Transport: 175,
  Shopping: 400,
  Travel: 450,
  Bills: 350,
  Health: 150,
  Subscriptions: 30,
}

export const budgets: Budget[] = CATEGORIES.map((category) => ({
  category,
  limit: LIMITS[category]!,
  spent: spentIn(lastMonth, category),
}))

// ─── Bills ──────────────────────────────────────────────────────────────────

const nextMonth = isoOf(dayOf(`${thisMonth}-01`) + 32).slice(0, 7)
const paid = (name: string, due: string) =>
  transactions.some((t) => t.description === name && t.date.slice(0, 7) === due.slice(0, 7) && t.date >= due)

/** What is still to pay: this month's bills with no payment yet, the card on the 20th, and next month's rent. */
export const bills: Bill[] = [
  ...MONTHLY_BILLS.flatMap((bill): Bill[] => {
    const due = `${thisMonth}-${String(bill.day).padStart(2, "0")}`
    if (paid(bill.name, due)) return []
    const unpaid: Bill = { id: bill.id, name: bill.name, amount: billAmount(bill.id, thisMonth), due }
    return [due > today && bill.autopay ? { ...unpaid, status: "scheduled" } : unpaid]
  }),
  { id: "card", name: CARD, amount: owedOn(today), due: `${thisMonth}-20`, status: "scheduled" },
  { id: "rent-next", name: "Rent", amount: billAmount("rent", nextMonth), due: `${nextMonth}-01`, status: "scheduled" },
]

// ─── Investments ────────────────────────────────────────────────────────────

/** The days the market was open: every weekday from the first day to today. */
const marketDays: string[] = []
for (let day = dayOf(FIRST_DAY); day <= dayOf(today); day++) if (!isWeekend(day)) marketDays.push(isoOf(day))

/** The market as a whole, as a multiple of where it started: a climb, a dip in spring, a long recovery. */
const MARKET: [string, number][] = [
  ["2025-12-01", 1],
  ["2026-02-18", 1.07],
  ["2026-04-07", 0.92],
  ["2026-06-16", 1.02],
  ["2026-09-09", 1.09],
  ["2026-11-25", 1.13],
  [today, 1.12],
]

function marketOn(date: string) {
  const t = dayOf(date)
  const next = MARKET.findIndex(([anchor]) => dayOf(anchor) >= t)
  if (next === -1) return MARKET.at(-1)![1]
  if (next === 0) return MARKET[0]![1]
  const [fromDate, from] = MARKET[next - 1]!
  const [toDate, to] = MARKET[next]!
  return from + ((to - from) * (t - dayOf(fromDate))) / (dayOf(toDate) - dayOf(fromDate))
}

type Security = {
  symbol: string
  name: string
  /** What one share cost on the first day and costs today. */
  from: number
  price: number
  /** How strongly it moves with the market, and how much on its own. */
  beta: number
  noise: number
  /** Shares held and what they cost, for what Amara owns. */
  shares?: number
  cost?: number
  assetClass?: "stocks" | "bonds" | "real-estate"
  /** Watched on the watchlist. */
  watched?: boolean
}

const SECURITIES: Security[] = [
  { symbol: "KITE", name: "Kite Labs", from: 146.2, price: 182.4, beta: 1.3, noise: 0.024, shares: 52, cost: 6240, assetClass: "stocks", watched: true },
  { symbol: "FERN", name: "Fernhill", from: 57.85, price: 64.18, beta: 0.9, noise: 0.014, shares: 140, cost: 8100, assetClass: "stocks", watched: true },
  { symbol: "LUMO", name: "Lumio", from: 31.4, price: 27.95, beta: 1.5, noise: 0.03, shares: 180, cost: 5760, assetClass: "stocks", watched: true },
  { symbol: "NPK", name: "Northpeak", from: 40.6, price: 48.72, beta: 1.1, noise: 0.018, shares: 85, cost: 3570, assetClass: "stocks", watched: true },
  { symbol: "TIDE", name: "Tidewater", from: 104.3, price: 112.36, beta: 0.8, noise: 0.016, watched: true },
  { symbol: "BRL", name: "Brightline", from: 171.5, price: 215.9, beta: 1.2, noise: 0.02, watched: true },
  { symbol: "HLGBX", name: "Global Bond Fund", from: 10.08, price: 10.42, beta: 0.05, noise: 0.002, shares: 1038.226, cost: 10600, assetClass: "bonds" },
  { symbol: "HLREX", name: "Real Estate Index Fund", from: 30.45, price: 31.85, beta: 0.5, noise: 0.007, shares: 154.12, cost: 4620, assetClass: "real-estate" },
]

/**
 * A close for every market day: the market's path times a random walk of the security's own,
 * bent so it starts at `from` and ends at today's price to the cent.
 */
function closesOf(security: Security, seed: number) {
  const random = seeded(seed)
  let own = 1
  const raw = marketDays.map((date) => {
    own *= 1 + (random() - 0.5) * security.noise
    return own * (1 + security.beta * (marketOn(date) - 1))
  })
  const first = raw[0]!
  const last = raw.at(-1)!
  const bend = (security.price * first) / (security.from * last) - 1
  return raw.map((value, i) =>
    i === raw.length - 1 ? security.price : cents(((security.from * value) / first) * (1 + (bend * i) / (raw.length - 1)))
  )
}

const closes = new Map(SECURITIES.map((security, i) => [security.symbol, closesOf(security, 7001 + i * 131)]))
const recent = (symbol: string) => closes.get(symbol)!.slice(-30)
const dayChange = (symbol: string) => {
  const [before, last] = closes.get(symbol)!.slice(-2)
  return Math.round((last! / before! - 1) * 1e6) / 1e6
}

const owned = SECURITIES.filter((security) => security.shares !== undefined)

export const holdings: Holding[] = owned.map((security) => ({
  symbol: security.symbol,
  name: security.name,
  shares: security.shares!,
  price: security.price,
  dayChange: dayChange(security.symbol),
  cost: security.cost!,
  history: recent(security.symbol),
}))

/** The brokerage account's value at every close: each holding's shares at that day's price. */
export const portfolioHistory: TimePoint[] = marketDays.map((date, i) => ({
  date,
  value: sum(owned.map((security) => cents(security.shares! * closes.get(security.symbol)![i]!))),
}))

const portfolioValue = portfolioHistory.at(-1)!.value

const ASSET_CLASSES = [
  { id: "stocks", label: "Stocks" },
  { id: "bonds", label: "Bonds" },
  { id: "real-estate", label: "Real estate" },
] as const

export const allocation: AssetClass[] = ASSET_CLASSES.map(({ id, label }) => ({
  id,
  label,
  value: sum(owned.filter((security) => security.assetClass === id).map((security) => cents(security.shares! * security.price))),
}))

export const watchlist: WatchItem[] = SECURITIES.filter((security) => security.watched).map((security) => ({
  symbol: security.symbol,
  name: security.name,
  price: security.price,
  change: dayChange(security.symbol),
  history: recent(security.symbol),
}))

// ─── Balances over time ─────────────────────────────────────────────────────

/** The portfolio's value at the last close on or before a date. */
function investedOn(date: string) {
  let value = portfolioHistory[0]!.value
  for (const point of portfolioHistory) {
    if (point.date > date) break
    value = point.value
  }
  return value
}

const netWorthOn = (date: string) => cents(cashOn(date) + investedOn(date) - owedOn(date))
/** The change from then to now as a fraction, to four places: 0.0142 is up 1.42%. */
const change = (now: number, then: number) => (then === 0 ? 0 : Math.round(((now - then) / Math.abs(then)) * 1e4) / 1e4)

/** Net worth at the end of every week, and today. */
export const netWorthHistory: TimePoint[] = [...ledger.closes.keys()]
  .filter((date) => new Date(Date.parse(date)).getUTCDay() === 5 || date === today)
  .map((date) => ({ date, value: netWorthOn(date) }))

/** The last day of every whole month, then today, for the trends on the stat cards. */
const monthEnds = [...ledger.closes.keys()].filter((date) => isoOf(dayOf(date) + 1).endsWith("-01") || date === today)

/** Balances today, and each one's change since a month ago. The card's change is in what it owes. */
export const accounts: Account[] = [
  {
    id: "checking",
    name: CHECKING,
    kind: "checking",
    balance: balanceOn(today, CHECKING),
    last4: "2210",
    change: change(balanceOn(today, CHECKING), balanceOn(monthAgo, CHECKING)),
  },
  {
    id: "savings",
    name: SAVINGS,
    kind: "savings",
    balance: balanceOn(today, SAVINGS),
    last4: "9034",
    change: change(balanceOn(today, SAVINGS), balanceOn(monthAgo, SAVINGS)),
  },
  {
    id: "card",
    name: CARD,
    kind: "credit",
    balance: balanceOn(today, CARD),
    last4: "4821",
    limit: CARD_LIMIT,
    change: change(owedOn(today), owedOn(monthAgo)),
  },
  {
    id: "brokerage",
    name: BROKERAGE,
    kind: "brokerage",
    balance: portfolioValue,
    last4: "5517",
    change: change(portfolioValue, investedOn(monthAgo)),
  },
]

export const cards: PaymentCard[] = [
  { id: "debit", name: "Halcyon Debit", last4: "7730", holder: user.name, expires: "08/29", kind: "debit", accountId: "checking", frozen: true },
  { id: "credit", name: "Halcyon Credit", last4: "4821", holder: user.name, expires: "03/28", kind: "credit", accountId: "card" },
]

// ─── The overview ───────────────────────────────────────────────────────────

const lastMonthFlow = cashFlow.at(-1)!
const monthBeforeFlow = cashFlow.at(-2)!

export const stats: StatCard[] = [
  {
    id: "net-worth",
    label: "Net worth",
    value: netWorthOn(today),
    change: change(netWorthOn(today), netWorthOn(monthAgo)),
    changeLabel: "vs a month ago",
    trend: monthEnds.map(netWorthOn),
  },
  {
    id: "cash",
    label: "Cash",
    value: cashOn(today),
    change: change(cashOn(today), cashOn(monthAgo)),
    changeLabel: "vs a month ago",
    trend: monthEnds.map(cashOn),
  },
  {
    id: "investments",
    label: "Investments",
    value: portfolioValue,
    change: change(portfolioValue, investedOn(monthAgo)),
    changeLabel: "vs a month ago",
    trend: monthEnds.map(investedOn),
  },
  {
    id: "spent",
    label: `Spent in ${period.label}`,
    value: lastMonthFlow.spending,
    change: change(lastMonthFlow.spending, monthBeforeFlow.spending),
    changeLabel: `vs ${period.previousLabel}`,
    trend: cashFlow.map((month) => month.spending),
    goodWhen: "down",
  },
]

// ─── Notifications ──────────────────────────────────────────────────────────

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const overBudget = budgets.filter((budget) => budget.spent > budget.limit)
const lastPay = transactions.find((t) => t.description === "Salary")!
const gym = bills.find((bill) => bill.id === "gym")!

export const notifications: ShellNotification[] = [
  {
    id: "gym",
    title: "Kestrel Fitness could not take its payment",
    description: `Your debit card is frozen, so ${money.format(gym.amount)} is overdue. Pay it from checking or unfreeze the card.`,
    time: ago(gym.due),
    href: "/dashboard/accounts",
    unread: true,
  },
  ...overBudget.slice(0, 1).map((budget) => ({
    id: `budget-${budget.category.toLowerCase()}`,
    title: `${budget.category} went over budget in ${period.label}`,
    description: `${money.format(budget.spent)} of ${money.format(budget.limit)} spent.`,
    time: ago(`${thisMonth}-01`),
    href: "/dashboard/budgets",
    unread: true,
  })),
  {
    id: "pay",
    title: "Your pay from Fernhill arrived",
    description: `${money.format(lastPay.amount)} is in ${CHECKING}.`,
    time: ago(lastPay.date),
    href: "/dashboard/transactions",
  },
]
