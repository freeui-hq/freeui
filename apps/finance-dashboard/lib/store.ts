"use client"

import { useSyncExternalStore } from "react"

import { TODAY } from "@/lib/config"
import { accountName, owedOn } from "@/lib/finance/balances"
import { cents } from "@/lib/finance/money"
import { sample } from "@/lib/finance/sample"
import type { Card, Goal, Occurrence, Preferences, Profile, State, Transaction } from "@/lib/finance/types"

/*
 * The app's state: one object, read with useStore and changed with the functions below. The server
 * renders the sample data. In the browser, changes are kept in localStorage and read back on the
 * next visit. To put a real backend behind the app, replace the body of each function with a call
 * to your API and load the first state from it; the pages only know these functions.
 */

const KEY = "halcyon-data"
/** Raise it when State changes shape, and what browsers have kept is thrown away. */
const VERSION = 1

let state: State = sample
let loaded = false
const listeners = new Set<() => void>()

function load() {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "null") as { version: number; state: State } | null
    state = kept?.version === VERSION ? { ...sample, ...kept.state } : sample
  } catch {
    state = sample
  }
}

function set(change: Partial<State>) {
  state = { ...state, ...change }
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: VERSION, state }))
  } catch {}
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  // The first reader loads what the browser kept. React reads again after subscribing.
  if (!loaded) {
    loaded = true
    load()
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return
    load()
    for (const each of listeners) each()
  }
  if (listeners.size === 0) window.addEventListener("storage", onStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener("storage", onStorage)
  }
}

/** Reads one part of the state, and renders again when that part changes. */
export function useStore<Key extends keyof State>(key: Key): State[Key] {
  return useSyncExternalStore(
    subscribe,
    () => state[key],
    () => sample[key]
  )
}

/** Reads all of it, for what is worked out from several parts. */
export const useAppState = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => sample
  )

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
  const toCard = to === "card"
  // Paying all the card owes settles this month's payment, however it came about.
  const settled = settles ?? (toCard && amount >= owedOn(state.transactions) ? `card:${TODAY.slice(0, 7)}` : undefined)
  const added = addTransactions([
    {
      date: TODAY,
      description: toCard ? "Halcyon card payment" : `Transfer to ${accountName(to).toLowerCase()}`,
      category: "Transfers",
      account: from,
      amount: -cents(amount),
      status: "posted",
      ...(note ? { note } : {}),
      ...(settled ? { settles: settled } : {}),
    },
    {
      date: TODAY,
      description: toCard ? "Payment received" : `Transfer from ${accountName(from).toLowerCase()}`,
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
      date: TODAY,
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

/** Puts the sample data back. Returns a function that undoes it. */
export function reset() {
  const before = state
  set(sample)
  return () => set(before)
}
