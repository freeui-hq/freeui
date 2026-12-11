import type { Category, Spending } from "@/lib/categories"

/**
 * The shapes the app works with. Money is in major units, so 12.5 is $12.50, and a negative amount
 * is money out. Dates are ISO, such as "2026-12-09", and months such as "2026-12".
 */

export type Account = {
  id: string
  /** Such as "Everyday checking". */
  name: string
  /** Checking and savings are cash, credit is money owed, brokerage is investments. */
  kind: "checking" | "savings" | "credit" | "brokerage"
  last4?: string
  /** Where the account is held. */
  institution?: string
  /** When it was opened. */
  opened?: string
  /** What it held the night before the state's first day. What a credit card owed is below zero. */
  opening: number
  /** The day that is for, when it is not the state's first. What went through the account before then is in it already. */
  since?: string
  /** Credit only: the credit limit. */
  limit?: number
  /** Savings only: interest a year, as a fraction. */
  rate?: number
}

export type Transaction = {
  id: string
  date: string
  /** What the row says, such as "Juniper Market" or "Transfer to savings". */
  description: string
  /** Who was paid, or who paid you, when the description does not say. */
  merchant?: string
  category: Category
  /** The id of the account it belongs to. */
  account: string
  amount: number
  status: "posted" | "pending"
  note?: string
  /** The recurring payment it settles, and the month it settles it for: "rent:2026-12". */
  settles?: string
  /** For money moved between two of your accounts, the id of the transaction in the other one. */
  otherSide?: string
}

/** Something that comes every month: a bill, a subscription, pay, a transfer. */
export type Recurring = {
  id: string
  name: string
  /** What else people call it, so that the assistant knows: "power, electricity". */
  aka?: string
  merchant?: string
  category: Category
  /** The id of the account it is paid from, or into. */
  account: string
  /** The day of the month it falls on. */
  day: number
  /** Always positive. `kind` says which way it goes. A credit card is paid all it owes, whatever this says. */
  amount: number
  /** Amounts for months that differ, such as a power bill's. */
  amounts?: Record<string, number>
  /** Whether it is paid without you doing anything. */
  autopay: boolean
  /** The first day it can be due, when that is not the state's first, and the last, once it has been stopped. */
  from?: string
  until?: string
} & (
  | { kind: "bill" | "subscription" | "income" }
  // The id of the account it goes to.
  | { kind: "transfer"; to: string }
)

/** One month's turn of something recurring. */
export type Occurrence = {
  /** "rent:2026-12" */
  id: string
  recurring: Recurring
  due: string
  /** What was paid or, before it has been, what it is expected to come to. Zero is all that a card owes by then. */
  amount: number
  /** "scheduled" pays itself on the day; "due" waits for you; "overdue" has passed its day, and so has pay that is "expected". */
  status: "paid" | "scheduled" | "due" | "overdue" | "expected"
  /** The transaction that paid it. */
  paidBy?: Transaction
}

/** A pot of savings set aside for something. */
export type Goal = {
  id: string
  name: string
  /** What else people call it, so that the assistant knows: "emergency, emergency fund". */
  aka?: string
  target: number
  saved: number
  /** Set aside every month. */
  monthly: number
  /** The month it should be reached by. */
  by?: string
  /** What it is for, in a line. */
  note?: string
}

export type Card = {
  id: string
  name: string
  last4?: string
  /** Who it is made out to, when that is not just the name in the profile. */
  holder?: string
  /** As printed: "08/29". */
  expires?: string
  kind: "debit" | "credit"
  /** The id of the account it spends from. */
  account: string
  frozen: boolean
  /** Frozen because it was reported lost, so a new one is on its way. */
  lost?: boolean
  /** What it may spend in a month. */
  monthlyLimit?: number
  online: boolean
  contactless: boolean
  abroad: boolean
}

export type Security = {
  symbol: string
  name: string
  assetClass: "stocks" | "bonds" | "real-estate"
  /** One line on what it is. */
  about: string
  watched: boolean
}

export type Holding = {
  symbol: string
  /** The id of the account they are in. */
  account: string
  shares: number
  /** What the shares cost in all. */
  cost: number
}

/** What a share of each security closed at: the days the market was open, oldest first, and a price for each of them. */
export type Prices = {
  days: string[]
  /** By symbol. */
  closes: Record<string, number[]>
}

export type Profile = { name: string; email: string; image?: string }

export type Preferences = {
  alerts: { large: boolean; bills: boolean; budgets: boolean; weekly: boolean }
  twoStep: boolean
}

/** Somewhere you are signed in. */
export type Device = {
  id: string
  name: string
  /** The day it was last used. */
  lastUsed: string
  /** The one this is. */
  current?: boolean
}

/** Everything the app knows. Every figure it shows is worked out from this, in lib/finance. */
export type State = {
  /** The day the app takes as today. */
  today: string
  /** Whether the days go by in the browser, as they do once someone has begun with nothing. Otherwise it is the day that was loaded. */
  live?: boolean
  /** The first day there is anything to look back on. */
  since: string
  /** The day someone began, when they have put in something from before it since. */
  began?: string
  accounts: Account[]
  /** Newest first. */
  transactions: Transaction[]
  recurring: Recurring[]
  /** What each category may spend in a month. One that is not here has no limit yet. */
  limits: Partial<Record<Spending, number>>
  /** The month each of those was set in, if it was set since. There was none before then. */
  limitsSince?: Partial<Record<Spending, string>>
  goals: Goal[]
  cards: Card[]
  securities: Security[]
  holdings: Holding[]
  prices: Prices
  /** Ids of the notifications that have been read. */
  read: string[]
  profile: Profile
  preferences: Preferences
  devices: Device[]
}
