"use client"

import * as React from "react"

import { parseRenamed, type Spending } from "@/lib/categories"
import { DATA } from "@/lib/display-script"
import { belongingTo, cardName } from "@/lib/finance/accounts"
import { accountName, accountOf, keepBalance, owedOn } from "@/lib/finance/balances"
import { cardPaidBy, late, running } from "@/lib/finance/bills"
import { flawIn } from "@/lib/finance/check"
import { addDays, monthOf } from "@/lib/finance/dates"
import { cents } from "@/lib/finance/money"
import { billsPaidBy, paidSince, paymentOf, transferNames, transferOf } from "@/lib/finance/payments"
import { withTransactions } from "@/lib/finance/since"
import type { Account, Card, Goal, Occurrence, Preferences, Profile, Recurring, State, Transaction } from "@/lib/finance/types"
import { ADDED } from "@/lib/paths"

/*
 * The app's state in the browser: what loadState() in lib/data.ts returned, and the changes people
 * have made to it since. Read it with useStore or useAppState. Change it with the functions in the
 * second half of this file: each shows its change at once, and returns a function that undoes that
 * change and no other. This browser keeps the list of changes, and makes them again on the next
 * visit.
 *
 * To keep them with your API instead, set KEEPS to false, take out the tests of what the browser
 * keeps, and have each function send what it changed. This would be updateCard, once the one below
 * is called showCard, with a put() of yours that throws when your API says no:
 *
 *   export function updateCard(id: string, fields: Partial<Omit<Card, "id">>): Undo {
 *     const undo = showCard(id, fields)
 *     const save = () => send(() => put(`/cards/${id}`, state.cards.find((card) => card.id === id)))
 *     save()
 *     return () => {
 *       undo()
 *       save()
 *     }
 *   }
 *
 *   // One at a time, so that your API ends with what the page does. When one fails, none is sent
 *   // after it, and the app opens again with what your API has.
 *   let sending: Promise<unknown> = Promise.resolve()
 *   function send(request: () => Promise<unknown>) {
 *     sending = sending.then(request)
 *     sending.catch(() => location.reload())
 *   }
 */

/** Whether this browser keeps what people change. Not once your API does, or it would be made twice. */
export const KEEPS: boolean = true

/** Raise it when State or a change looks different, and what browsers have kept is thrown away. */
const VERSION = 2

/** A change someone made: its name, and what it was given. */
type Change = { id: string; name: string; given: unknown[] }

/** Takes a change back. */
export type Undo = () => void

/** What each change does, by its name: the parts of the state that are different after it. */
const doing = new Map<string, (state: State, ...given: unknown[]) => Partial<State>>()

/*
 * What was loaded, the changes made to it, and what they make of it. They are only set in the
 * browser: on a server, two people's requests would share them.
 */
let loaded: State | undefined
let changes: Change[] = []
let state!: State
/** Whether there were changes from the start, kept from another visit. */
let hadKept = false
/** Whether this browser keeps what is changed. It does not when its storage is turned off, or full. */
let isKeeping = true

const listeners = new Set<() => void>()

/** The parts of the state that are different after a change. */
const partsAfter = (change: Change, now: State) => doing.get(change.name)!(now, ...change.given)
/** A state after some changes to it. */
const after = (some: Change[], from: State) =>
  some.reduce((now, change) => ({ ...now, ...partsAfter(change, now) }), from)

function show(next: Change[]) {
  // What was changed after the rest is changed in what they made. After anything else, all of it is made again.
  const isMore = changes.every((change, i) => change === next[i])
  state = isMore ? after(next.slice(changes.length), state) : after(next, loaded!)
  changes = next
  for (const listener of listeners) listener()
}

// ─── Keeping the changes ────────────────────────────────────────────────────

type Kept = { version: number; whose: string | undefined; changes: Change[] }

const isChange = (value: unknown): value is Change => {
  const { id, name, given } = (value ?? {}) as Partial<Record<keyof Change, unknown>>
  return typeof id === "string" && typeof name === "string" && doing.has(name) && Array.isArray(given)
}

/** What this browser has kept, and whose money it was made to. */
function kept(): Kept {
  const none = { version: VERSION, whose: loaded?.profile.email, changes: [] }
  if (!KEEPS) return none
  try {
    const found = parseRenamed(localStorage.getItem(DATA) ?? "null") as Kept | null
    return found?.version === VERSION && Array.isArray(found.changes)
      ? { ...found, changes: found.changes.filter(isChange) }
      : none
  } catch {
    // Storage is turned off, and then the changes last until the page reloads.
    return { ...none, changes }
  }
}

/** Those of some changes that make sense. What a browser kept can be from another time, or have been broken since. */
function sound(all: Change[]) {
  let now = loaded!
  try {
    // They nearly always do, and it takes a while to look at each.
    if (!flawIn(after(all, now))) return all
  } catch {}
  return all.filter((change) => {
    try {
      const parts = partsAfter(change, now)
      if (flawIn(parts)) return false
      now = { ...now, ...parts }
      return true
    } catch {
      return false
    }
  })
}

/** As many changes as are kept apart, so that each can be undone and the app opens in no time. */
const MOST = 200
/** As many as are left apart once there are more. */
const LATEST = 50

/** Makes one change of the first so many, which is what they came to. */
function fold(all: Change[], count: number): Change[] {
  const then = changed(after(all.slice(0, count), loaded!), {})
  return [{ id: newId("change"), name: "putAll", given: [then] }, ...all.slice(count)]
}

function keep(all: Change[]) {
  const next = all.length > MOST ? fold(all, all.length - LATEST) : all
  try {
    const kept: Kept = { version: VERSION, whose: loaded?.profile.email, changes: next }
    // A field is taken away by changing it to undefined, which JSON would leave out.
    if (KEEPS) localStorage.setItem(DATA, JSON.stringify(kept, (_, value: unknown) => value ?? null))
    isKeeping = true
  } catch {
    isKeeping = false
  }
  show(next)
}

/** Begins with what was loaded, and follows what other tabs change. Returns a function that stops. */
export function start(from: State) {
  loaded = from
  changes = []
  state = from
  const follow = () => {
    const { whose, changes } = kept()
    show(whose === from.profile.email ? sound(changes) : [])
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === DATA) follow()
  }
  hadKept = kept().changes.length > 0
  follow()
  // What someone cleared, or put a copy in the place of, is not for this browser to keep once they have left.
  const last = changes.findLastIndex(({ name }) => name === "startWithNothing" || name === "restore")
  if (last > 0) keep(fold(changes, last + 1))
  passTime()
  window.addEventListener("storage", onStorage)
  window.addEventListener("focus", passTime)
  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener("focus", passTime)
  }
}

/** The day it is where the person is. */
function presentDay() {
  const now = new Date()
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, "0")).join("-")
}

/** Lets the days pass that have come since the last visit, for someone who lives by them. */
function passTime() {
  const today = presentDay()
  if (!state.live || state.today >= today) return
  // Days on which nothing was changed pass together.
  const before = changes.at(-1)?.name === "passTime" ? changes.slice(0, -1) : changes
  keep([...before, { id: newId("change"), name: "passTime", given: [today] }])
}

/** Whether two-step sign-in was turned on here. The sign-in page asks, as it opens before anything is loaded. */
export function isTwoStep() {
  const said = kept().changes.flatMap(({ name, given: [what] }) => {
    const isAll = name === "putAll" || name === "restore"
    const preferences = isAll ? (what as Partial<State> | null)?.preferences : name === "updatePreferences" ? what : null
    return (preferences as Partial<Preferences> | null | undefined)?.twoStep ?? []
  })
  return said.at(-1) === true
}

// ─── Reading it ─────────────────────────────────────────────────────────────

const Loaded = React.createContext<State | null>(null)

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** What was loaded, with what has been changed since. */
const useLatest = (from: State) =>
  React.useSyncExternalStore(
    subscribe,
    // Until the browser has started, as on the server, it is what was loaded.
    () => (loaded === from ? state : from),
    () => from
  )

/** Hands the pages inside it what was loaded for them. */
export function StoreProvider({ state: from, children }: { state: State; children: React.ReactNode }) {
  const now = useLatest(from)
  React.useEffect(() => start(from), [from])
  // The script in the head holds a page back while its figures are without what was kept.
  React.useEffect(() => {
    if (now === state) delete document.documentElement.dataset.held
  }, [now])
  return React.createElement(Loaded, { value: from }, children)
}

/** Whether what shows has changes in it that this browser kept from another visit. */
export const useHadKept = () =>
  React.useSyncExternalStore(
    subscribe,
    () => hadKept,
    () => false
  )

/**
 * Reads everything, for what is worked out from several parts of it. Each reader hears of changes
 * for itself: Next.js keeps the pages people leave, hidden, and React does not tell all of a
 * hidden page when a context changes.
 */
export function useAppState() {
  const from = React.useContext(Loaded)
  if (!from) throw new Error("The store is read inside StoreProvider, which app/(app)/layout.tsx puts around its pages.")
  return useLatest(from)
}

/** Reads one part of it. */
export const useStore = <Key extends keyof State>(key: Key): State[Key] => useAppState()[key]

/** Whether what is changed will be here on the next visit. */
export const useIsKept = () =>
  React.useSyncExternalStore(
    subscribe,
    () => isKeeping,
    () => true
  )

/** Whether what this browser has kept is in. Until it is, there is no saying that something is not there. */
export const useHasStarted = () =>
  React.useSyncExternalStore(
    subscribe,
    () => loaded !== undefined,
    () => false
  )

/** Everything, as a file could hold it. */
export const exportState = () => JSON.stringify(state, null, 2)

// ─── Changing it ────────────────────────────────────────────────────────────

/** Short ids that do not repeat within a visit or between two. */
const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`

/**
 * Makes a function that changes the state. `change` is given the state, and returns the parts of it
 * that are different after. It is run again after an undo and on the next visit, so it goes by what
 * it is given and by nothing else, such as the time or chance.
 */
function changing<Given extends unknown[]>(name: string, change: (state: State, ...given: Given) => Partial<State>) {
  doing.set(name, change as (state: State, ...given: unknown[]) => Partial<State>)
  return (...given: Given): Undo => {
    const made: Change = { id: newId("change"), name, given }
    keep([...changes, made])
    return () => keep(without(changes, [made.id]))
  }
}

const without = <Thing extends { id: string }>(things: Thing[], ids: string[]) =>
  things.filter(({ id }) => !ids.includes(id))

/** Something with some of its fields changed. One that is changed to nothing is taken away. */
const changed = <Thing extends object>(thing: Thing, fields: Partial<Thing>) =>
  Object.fromEntries(Object.entries({ ...thing, ...fields }).filter(([, value]) => value != null)) as Thing

/** The same, of one thing in a list. */
const changedIn = <Thing extends { id: string }>(things: Thing[], id: string, fields: Partial<NoInfer<Thing>>) =>
  things.map((thing) => (thing.id === id ? changed(thing, fields) : thing))

/** Puts everything back as it was loaded. */
export function reset(): Undo {
  const before = changes
  const ids = before.map(({ id }) => id)
  keep([])
  return () => keep([...before, ...without(changes, ids)])
}

/** What there need not be, so that none of it is left when something else takes the place of everything. */
const AFRESH = { live: undefined, began: undefined, limitsSince: undefined }

/** Clears everything but who you are and how you like things, so that you can begin with your own, today. */
export const startWithNothing = () => clear(presentDay())

const clear = changing("startWithNothing", (_, today: string) => ({
  ...AFRESH,
  today,
  live: true,
  since: today,
  accounts: [],
  transactions: [],
  recurring: [],
  limits: {},
  goals: [],
  cards: [],
  securities: [],
  holdings: [],
  prices: { days: [], closes: {} },
  read: [],
}))

/** A state on a later day, with what has paid itself by then. */
const on = (today: string, then: State) => ({
  ...withTransactions(then, [...paidSince({ ...then, today }, then.today), ...then.transactions]),
  today,
})

changing("passTime", (now, today: string) => on(today, now))

/** Puts a copy that readCopy() has checked in the place of everything. */
export function restore(copy: State) {
  const today = presentDay()
  return putBack(copy, copy.live && copy.today < today ? today : copy.today)
}

const putBack = changing("restore", (_, copy: State, today: string) => ({ ...AFRESH, ...copy, ...on(today, copy) }))

changing("putAll", (_, all: State) => ({ ...AFRESH, ...all }))

// ─── Accounts ───────────────────────────────────────────────────────────────

/** Adds an account and, when it is one to spend from, its card. Undone, it takes with it what was done with it since. */
export function addAccount(account: Omit<Account, "id">) {
  const { name, kind } = account
  const id = newId(ADDED)
  const card: Card = {
    id: newId("card"),
    name: cardName(name),
    kind: kind === "credit" ? "credit" : "debit",
    account: id,
    frozen: false,
    online: true,
    contactless: true,
    abroad: true,
  }
  putAccount({ ...account, id }, kind === "checking" || kind === "credit" ? [card] : [])
  return () => keep(changes.filter((change) => !JSON.stringify(change).includes(id)))
}

const putAccount = changing("addAccount", ({ accounts, cards }, account: Account, withCards: Card[]) => ({
  accounts: [...accounts, changed(account, {})],
  cards: [...cards, ...withCards],
}))

/** Changes an account. What is called after it still is: its card, and what is moved to it every month. */
export const updateAccount = changing(
  "updateAccount",
  (now, id: string, fields: Partial<Omit<Account, "id">>) => {
    const then = { ...now, accounts: changedIn(now.accounts, id, fields) }
    return {
      accounts: then.accounts,
      cards: now.cards.map((card) =>
        card.account === id && card.name === cardName(accountName(now, id))
          ? { ...card, name: cardName(accountName(then, id)) }
          : card
      ),
      recurring: now.recurring.map((item) =>
        item.kind === "transfer" && item.name === transferNames(now, item.account, item.to)[0]
          ? { ...item, name: transferNames(then, item.account, item.to)[0] }
          : item
      ),
    }
  }
)

/** Removes an account, and all that belongs to it. What was moved between it and another stays in the other. */
export const removeAccount = changing("removeAccount", (now, id: string) => {
  const gone = belongingTo(now, id)
  const rest = <Thing>(all: Thing[], gone: Thing[]) => all.filter((each) => !gone.includes(each))
  const left = {
    accounts: without(now.accounts, [id]),
    recurring: rest(now.recurring, gone.recurring),
    cards: rest(now.cards, gone.cards),
    holdings: rest(now.holdings, gone.holdings),
  }
  return { ...left, ...withTransactions({ ...now, ...left }, rest(now.transactions, gone.transactions)) }
})

// ─── Transactions ───────────────────────────────────────────────────────────

/** Adds transactions. One that pays a bill settles it. */
export function addTransactions(drafts: Omit<Transaction, "id">[]) {
  const bills = billsPaidBy(state, drafts)
  return putTransactions(
    drafts.map((draft, i) => ({ ...draft, id: newId("txn"), ...(bills[i] ? { settles: bills[i].id } : {}) }))
  )
}

const putTransactions = changing("addTransactions", (now, added: Transaction[]) =>
  withTransactions(now, [...added, ...now.transactions])
)

/** Changes a transaction. The other side of a transfer takes its date and its amount. A date alone changes nothing about what an account holds. */
export const updateTransaction = changing(
  "updateTransaction",
  (now, id: string, fields: Partial<Omit<Transaction, "id">>) => {
    const one = now.transactions.find((t) => t.id === id)
    if (!one) return {}
    const { date, amount, account } = changed(one, fields)
    /** What the other side of a transfer is called, when this side is in an account. */
    const named = (other: Transaction, account: string) =>
      other.amount < 0 ? transferNames(now, other.account, account)[0] : transferNames(now, account, other.account)[1]
    const transactions = changedIn(now.transactions, id, fields).map((t) => {
      if (t.otherSide !== id) return t
      const description = t.description === named(t, one.account) ? named(t, account) : t.description
      return { ...t, date, amount: -amount, description }
    })
    const { accounts = now.accounts, ...parts } = withTransactions(now, transactions)
    const keep = (all: Account[], t: Transaction, i: number) =>
      t === now.transactions[i] ? all : keepBalance(all, now.transactions[i], t)
    return { ...parts, accounts: transactions.reduce(keep, accounts) }
  }
)

/** Removes transactions, and the other sides of those that are transfers. */
export const removeTransactions = changing("removeTransactions", (now, ids: string[]) =>
  withTransactions(
    now,
    without(now.transactions, ids).filter(({ otherSide }) => !otherSide || !ids.includes(otherSide))
  )
)

/** Moves money between two of your accounts: out of one and into the other. */
export function transfer({ from, to, amount, note }: { from: string; to: string; amount: number; note?: string }) {
  const { today } = state
  const account = accountOf(state, to)
  const card = account?.kind === "credit" ? account : undefined
  // Paying all a card owes settles this month's payment, however it came about.
  const payment = running(state).find((item) => card && cardPaidBy(state, item) === card)
  const isAll = card && amount >= owedOn(state, today, [card])
  const settles = payment && isAll ? `${payment.id}:${monthOf(today)}` : undefined
  return putTransactions(transferOf(state, { from, to, amount, note, settles }, [newId("txn"), newId("txn")]))
}

/** Pays a bill from its account now. Pay comes into its account instead. */
export const payBill = (bill: Occurrence) => putTransactions(paymentOf(state, bill, [newId("txn"), newId("txn")]))

// ─── What comes every month ─────────────────────────────────────────────────

/** Each kind of something, before it has an id. */
type Draft<Thing> = Thing extends unknown ? Omit<Thing, "id"> : never

/** Adds a bill, a subscription, pay or a transfer, from today on. */
export const addRecurring = (item: Draft<Recurring>) =>
  putRecurring({ ...item, id: newId("monthly"), from: state.today })

const putRecurring = changing("addRecurring", ({ recurring }, item: Recurring) => ({ recurring: [...recurring, item] }))

/** Changes one from now on. What has been paid stays as it was. */
export const updateRecurring = changing(
  "updateRecurring",
  ({ recurring }, id: string, fields: Partial<Omit<Recurring, "id">>) => ({ recurring: changedIn(recurring, id, fields) })
)

/** Stops one, from the first time it has not been paid. What has been paid stays paid. */
export function stopRecurring(id: string) {
  const unpaid = late(state).find(({ recurring }) => recurring.id === id)?.due ?? state.today
  return updateRecurring(id, { until: addDays(unpaid, -1) })
}

// ─── Budgets and goals ──────────────────────────────────────────────────────

/** Sets what some categories may spend in a month. Undefined is no limit. */
export const setLimits = changing("setLimits", ({ limits, limitsSince = {}, today }, to: State["limits"]) => {
  const isNew = (category: string) => !(category in limits)
  const since = Object.keys(to).map((category) => [category, isNew(category) ? monthOf(today) : limitsSince[category as Spending]])
  return { limits: changed(limits, to), limitsSince: changed(limitsSince, Object.fromEntries(since)) }
})

export const addGoal = (goal: Omit<Goal, "id">) => putGoal({ ...goal, id: newId("goal") })

const putGoal = changing("addGoal", ({ goals }, goal: Goal) => ({ goals: [...goals, goal] }))

export const updateGoal = changing("updateGoal", ({ goals }, id: string, fields: Partial<Omit<Goal, "id">>) => ({
  goals: changedIn(goals, id, fields),
}))

/** Puts some of the savings into a goal or, below zero, takes some back out. */
export const fillGoal = changing("fillGoal", ({ goals }, id: string, amount: number) => ({
  goals: goals.map((goal) =>
    goal.id === id ? { ...goal, saved: Math.max(0, cents(goal.saved + amount)) } : goal
  ),
}))

/** Removes a goal, which hands what it held back to savings. */
export const removeGoal = changing("removeGoal", ({ goals }, id: string) => ({ goals: without(goals, [id]) }))

// ─── Cards, notifications and settings ──────────────────────────────────────

export const updateCard = changing("updateCard", ({ cards }, id: string, fields: Partial<Omit<Card, "id">>) => ({
  cards: changedIn(cards, id, fields),
}))

/** Marks notifications as read. */
export const markRead = changing("markRead", ({ read }, ids: string[]) => ({ read: [...new Set([...read, ...ids])] }))

export const updateProfile = changing("updateProfile", ({ profile }, fields: Partial<Profile>) => ({
  profile: changed(profile, fields),
}))

export const updatePreferences = changing("updatePreferences", ({ preferences }, fields: Partial<Preferences>) => ({
  preferences: changed(preferences, fields),
}))

export const signOutDevice = changing("signOutDevice", ({ devices }, id: string) => ({
  devices: without(devices, [id]),
}))
