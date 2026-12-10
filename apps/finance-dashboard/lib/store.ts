"use client"

import * as React from "react"

import { accountName, owedOn } from "@/lib/finance/balances"
import { cents } from "@/lib/finance/money"
import type { Card, Goal, Occurrence, Preferences, Profile, State, Transaction } from "@/lib/finance/types"

/*
 * The app's state in the browser: what loadState() in lib/data.ts returned, and the changes people
 * have made to it. Read it with useStore or useAppState, and change it with the functions below.
 * The changes are kept in localStorage and read back on the next visit.
 */

/** The parts of the state that people change here, which is what this browser keeps. */
const PARTS = ["transactions", "limits", "goals", "cards", "read", "profile", "preferences", "devices"] as const

const KEY = "halcyon-data"
/** Raise it when State changes shape, and what browsers have kept is thrown away. */
const VERSION = 2

/*
 * What was loaded, and what it has become. Both are only set in the browser. On a server, two
 * people's requests would share them.
 */
let loaded: State | undefined
let state!: State
const listeners = new Set<() => void>()

/** The parts this browser kept. */
function kept(): Partial<State> {
  try {
    const found = JSON.parse(localStorage.getItem(KEY) ?? "null") as { version: number; state: Partial<State> } | null
    return found?.version === VERSION ? found.state : {}
  } catch {
    return {}
  }
}

function show(next: State) {
  state = next
  for (const listener of listeners) listener()
}

function set(change: Partial<State>) {
  show({ ...state, ...change })
  try {
    const parts = Object.fromEntries(PARTS.map((part) => [part, state[part]]))
    localStorage.setItem(KEY, JSON.stringify({ version: VERSION, state: parts }))
  } catch {}
}

function start(from: State) {
  loaded = from
  show({ ...from, ...kept() })
  // Another tab changed something.
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) show({ ...from, ...kept() })
  }
  window.addEventListener("storage", onStorage)
  return () => window.removeEventListener("storage", onStorage)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

const Loaded = React.createContext<State | null>(null)

/** Hands the pages inside it what was loaded for them. */
export function StoreProvider({ state: from, children }: { state: State; children: React.ReactNode }) {
  React.useEffect(() => start(from), [from])
  return React.createElement(Loaded, { value: from }, children)
}

function useRead<Read>(read: (state: State) => Read) {
  const from = React.useContext(Loaded)
  if (!from) throw new Error("The store is read inside StoreProvider, which app/(app)/layout.tsx puts around its pages.")
  return React.useSyncExternalStore(
    subscribe,
    // Before the browser has started, as on the server, it is what was loaded.
    () => read(loaded === from ? state : from),
    () => read(from)
  )
}

/** Reads one part of the state, and renders again when that part changes. */
export const useStore = <Key extends keyof State>(key: Key): State[Key] => useRead((all) => all[key])

/** Reads all of it, for what is worked out from several parts. */
export const useAppState = () => useRead((all) => all)

/** Whether two-step sign-in was turned on here, for the sign-in page, which opens before there is anyone to load for. */
export const isTwoStep = () => kept().preferences?.twoStep === true

/** Short ids that do not repeat within a visit or between two. */
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`

// ─── Transactions ───────────────────────────────────────────────────────────

/** Newest first. Transactions of the same day keep the order they arrived in. */
const sorted = (transactions: Transaction[]) => [...transactions].sort((a, b) => b.date.localeCompare(a.date))

export function addTransactions(drafts: Omit<Transaction, "id">[]) {
  const added = drafts.map((draft): Transaction => ({ ...draft, id: newId("txn") }))
  set({ transactions: sorted([...added, ...state.transactions]) })
  return added
}

export function updateTransaction(id: string, change: Partial<Omit<Transaction, "id">>) {
  set({ transactions: sorted(state.transactions.map((t) => (t.id === id ? { ...t, ...change } : t))) })
}

/** Removes transactions, and returns a function that puts them back. */
export function removeTransactions(ids: string[]) {
  const removed = state.transactions.filter((t) => ids.includes(t.id))
  set({ transactions: state.transactions.filter((t) => !ids.includes(t.id)) })
  return () => set({ transactions: sorted([...removed, ...state.transactions]) })
}

/** Moves money between two of your accounts. Returns a function that undoes it. */
export function transfer({
  from,
  to,
  amount,
  note,
  settles,
}: {
  from: string
  to: string
  amount: number
  note?: string
  /** The recurring transfer it makes, and the month it makes it for. */
  settles?: string
}) {
  const { today } = state
  const toCard = to === "card"
  // Paying all the card owes settles this month's payment, however it came about.
  const settled = settles ?? (toCard && amount >= owedOn(state) ? `card:${today.slice(0, 7)}` : undefined)
  const added = addTransactions([
    {
      date: today,
      description: toCard ? "Halcyon card payment" : `Transfer to ${accountName(state, to).toLowerCase()}`,
      category: "Transfers",
      account: from,
      amount: -cents(amount),
      status: "posted",
      ...(note ? { note } : {}),
      ...(settled ? { settles: settled } : {}),
    },
    {
      date: today,
      description: toCard ? "Payment received" : `Transfer from ${accountName(state, from).toLowerCase()}`,
      category: "Transfers",
      account: to,
      amount: cents(amount),
      status: "posted",
    },
  ])
  return () => void removeTransactions(added.map((t) => t.id))
}

/** Pays a bill from its account now. Returns a function that undoes it. */
export function payBill({ id, recurring, amount }: Occurrence) {
  if (recurring.kind === "transfer")
    return transfer({ from: recurring.account, to: recurring.id === "card" ? "card" : "savings", amount, settles: id })
  const added = addTransactions([
    {
      date: state.today,
      description: recurring.name,
      ...(recurring.merchant ? { merchant: recurring.merchant } : {}),
      category: recurring.category,
      account: recurring.account,
      amount: -cents(amount),
      status: "posted",
      settles: id,
    },
  ])
  return () => void removeTransactions(added.map((t) => t.id))
}

// ─── Budgets and goals ──────────────────────────────────────────────────────

export const setLimit = (category: string, limit: number) => set({ limits: { ...state.limits, [category]: limit } })

export function addGoal(goal: Omit<Goal, "id">) {
  const added: Goal = { ...goal, id: newId("goal") }
  set({ goals: [...state.goals, added] })
  return added
}

export const updateGoal = (id: string, change: Partial<Omit<Goal, "id">>) =>
  set({ goals: state.goals.map((goal) => (goal.id === id ? { ...goal, ...change } : goal)) })

/** Removes a goal, which hands what it held back to savings. Returns a function that brings it back. */
export function removeGoal(id: string) {
  const before = state.goals
  set({ goals: before.filter((goal) => goal.id !== id) })
  return () => set({ goals: before })
}

// ─── Cards, notifications and settings ──────────────────────────────────────

export const updateCard = (id: string, change: Partial<Omit<Card, "id">>) =>
  set({ cards: state.cards.map((card) => (card.id === id ? { ...card, ...change } : card)) })

export const markRead = (ids: string[]) => set({ read: [...new Set([...state.read, ...ids])] })

export const updateProfile = (change: Partial<Profile>) => set({ profile: { ...state.profile, ...change } })

export const updatePreferences = (change: Partial<Preferences>) =>
  set({ preferences: { ...state.preferences, ...change } })

/** Signs a device out. Returns a function that signs it back in. */
export function signOutDevice(id: string) {
  const before = state.devices
  set({ devices: before.filter((device) => device.id !== id) })
  return () => set({ devices: before })
}

/** Everything, as a file could hold it. */
export const exportState = () => JSON.stringify(state, null, 2)

/** Puts back what was loaded. Returns a function that undoes it. */
export function reset() {
  const before = state
  set(loaded!)
  return () => set(before)
}
