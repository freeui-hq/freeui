import { beforeEach, describe, expect, test, vi } from "vitest"

import { netWorthOn } from "@/lib/finance/balances"
import { late, occurrences } from "@/lib/finance/bills"
import type { Account, Goal, Recurring, State, Transaction } from "@/lib/finance/types"
import { KEEPS } from "@/lib/store"

import { aState } from "./a-state"

const goal = (id: string, saved: number): Goal => ({ id, name: id, target: 1000, saved, monthly: 50 })
const bought = (id: string, date: string, amount: number): Transaction => ({
  id,
  date,
  description: id,
  category: "Dining",
  account: "checking",
  amount,
  status: "posted",
})

const loaded = aState({
  transactions: [bought("cake", "2026-12-08", -8), bought("tea", "2026-12-08", -3), bought("lunch", "2026-12-01", -12)],
  goals: [goal("boat", 100), goal("bike", 200), goal("home", 300)],
  limits: { Dining: 300, Travel: 100 },
  devices: ["here", "phone", "work"].map((id) => ({ id, name: id, lastUsed: "2026-12-09" })),
  profile: { name: "Nina Petrova", email: "nina@example.com", image: "/nina.webp" },
})

/** For what this browser keeps until a later visit, as long as it keeps anything. */
const later = test.runIf(KEEPS)

/** Opens the app in a browser tab of its own, where the store starts afresh. */
async function aTab(from: State = loaded) {
  vi.resetModules()
  const store = await import("@/lib/store")
  const close = store.start(from)
  return { ...store, close, now: () => JSON.parse(store.exportState()) as State }
}

const ids = (things: { id: string }[]) => things.map(({ id }) => id)

/** Makes it noon on some day, for a browser that asks. */
const makeIt = (day: string) => vi.setSystemTime(`${day}T12:00`)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] })
  makeIt("2026-12-09")
  const kept = new Map<string, string>()
  const window = new EventTarget()
  vi.stubGlobal("window", window)
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => {
      kept.set(key, value)
      // Tabs hear of what another one keeps.
      window.dispatchEvent(Object.assign(new Event("storage"), { key }))
    },
  })
})

describe("undoing takes back one change, whatever has happened since", () => {
  test("two goals that were deleted come back one at a time, to where they were", async () => {
    const { now, removeGoal } = await aTab()
    const undoBoat = removeGoal("boat")
    const undoBike = removeGoal("bike")
    expect(ids(now().goals)).toEqual(["home"])
    undoBoat()
    expect(ids(now().goals)).toEqual(["boat", "home"])
    undoBike()
    expect(now().goals).toEqual(loaded.goals)
  })

  test("a goal that comes back leaves the others as they are now", async () => {
    const { now, removeGoal, fillGoal } = await aTab()
    const undo = removeGoal("boat")
    fillGoal("home", 100)
    undo()
    expect(now().goals.map(({ id, saved }) => [id, saved])).toEqual([
      ["boat", 100],
      ["bike", 200],
      ["home", 400],
    ])
  })

  test("money put into a goal twice is taken back in either order", async () => {
    const { now, fillGoal } = await aTab()
    const saved = () => now().goals[0]!.saved
    const undoFirst = fillGoal("boat", 100)
    const undoSecond = fillGoal("boat", 250)
    undoFirst()
    expect(saved()).toBe(350)
    undoSecond()
    expect(saved()).toBe(100)
  })

  test("a transaction that was changed has exactly the fields it had", async () => {
    const { now, updateTransaction } = await aTab()
    const undo = updateTransaction("tea", { date: "2026-12-01", amount: -4, note: "With Hana." })
    expect(now().transactions.find(({ id }) => id === "tea")).toMatchObject({ amount: -4, note: "With Hana." })
    undo()
    expect(now().transactions).toEqual(loaded.transactions)
  })

  test("of two changes to one thing, the later stays when the earlier is undone", async () => {
    const { now, updateTransaction, setLimits } = await aTab()
    const undoAmount = updateTransaction("tea", { amount: -4 })
    updateTransaction("tea", { amount: -5, description: "Two teas" })
    undoAmount()
    expect(now().transactions.find(({ id }) => id === "tea")).toMatchObject({ amount: -5, description: "Two teas" })

    const undoLow = setLimits({ Dining: 50 })
    const undoHigh = setLimits({ Dining: 500 })
    undoLow()
    expect(now().limits).toEqual({ Dining: 500, Travel: 100 })
    undoHigh()
    expect(now().limits).toEqual(loaded.limits)
  })

  test("a transaction that was deleted comes back once, to its place in the day", async () => {
    const { now, removeTransactions } = await aTab()
    const undo = removeTransactions(["cake"])
    undo()
    undo()
    expect(now().transactions).toEqual(loaded.transactions)
  })

  test("starting again and what came after are undone in either order, and nothing is there twice", async () => {
    const { now, addTransactions, removeTransactions, reset } = await aTab()
    addTransactions([bought("", "2026-12-09", -20)])
    const undoReset = reset()
    expect(now()).toEqual(loaded)
    const undoDelete = removeTransactions(["tea"])
    undoReset()
    expect(now().transactions.map(({ description }) => description)).toEqual(["", "cake", "lunch"])
    undoReset()
    undoDelete()
    expect(now().transactions.map(({ description }) => description)).toEqual(["", "cake", "tea", "lunch"])
  })

  test("two devices that were signed out are signed in again in turn", async () => {
    const { now, signOutDevice } = await aTab()
    const undoPhone = signOutDevice("phone")
    const undoWork = signOutDevice("work")
    undoPhone()
    expect(ids(now().devices)).toEqual(["here", "phone"])
    undoWork()
    expect(now().devices).toEqual(loaded.devices)
  })

  test("cards, the profile and preferences go back to what they were", async () => {
    const { now, updateProfile, updatePreferences } = await aTab()
    const undoName = updateProfile({ name: "Nina" })
    const undoPhoto = updateProfile({ image: undefined })
    const undoTwoStep = updatePreferences({ twoStep: true })
    expect(now().profile).toEqual({ name: "Nina", email: "nina@example.com" })
    undoName()
    expect(now().profile).toEqual({ name: "Nina Petrova", email: "nina@example.com" })
    undoPhoto()
    undoTwoStep()
    expect(now()).toEqual(loaded)
  })
})

describe("every kind of change is undone in any order", () => {
  const monthly = (id: string): Recurring => ({
    id,
    name: id,
    kind: "bill",
    category: "Health",
    account: "checking",
    day: 7,
    amount: 39,
    autopay: true,
  })
  const everything = aState({
    ...loaded,
    recurring: [monthly("rent"), monthly("water")],
    accounts: [
      { id: "checking", name: "Checking", kind: "checking", last4: "1", institution: "A bank", opening: 500 },
      { id: "savings", name: "Savings", kind: "savings", last4: "2", institution: "A bank", opening: 0 },
      { id: "spare", name: "Spare", kind: "checking", opening: 5 },
    ],
    cards: [
      {
        id: "debit",
        name: "Debit",
        last4: "1",
        holder: "Nina Petrova",
        expires: "08/29",
        kind: "debit",
        account: "checking",
        frozen: false,
        monthlyLimit: 900,
        online: true,
        contactless: true,
        abroad: true,
      },
    ],
  })
  type Tab = Awaited<ReturnType<typeof aTab>>
  const CHANGES: Record<string, (tab: Tab) => () => void> = {
    addTransactions: (tab) => tab.addTransactions([bought("", "2026-12-05", -20)]),
    updateTransaction: (tab) => tab.updateTransaction("tea", { amount: -4, note: "With Hana." }),
    removeTransactions: (tab) => tab.removeTransactions(["cake"]),
    transfer: (tab) => tab.transfer({ from: "checking", to: "savings", amount: 200 }),
    payBill: (tab) => tab.payBill({ id: "gym:2026-12", recurring: monthly("gym"), due: "2026-12-07", amount: 39, status: "overdue" }),
    setLimits: (tab) => tab.setLimits({ Dining: 50, Travel: undefined }),
    addGoal: (tab) => tab.addGoal({ name: "A shed for it", target: 900, saved: 0, monthly: 10 }),
    updateGoal: (tab) => tab.updateGoal("bike", { target: 1500, by: "2027-05" }),
    fillGoal: (tab) => tab.fillGoal("home", 75),
    removeGoal: (tab) => tab.removeGoal("boat"),
    updateCard: (tab) => tab.updateCard("debit", { frozen: true }),
    markRead: (tab) => tab.markRead(["failed:gym:2026-12"]),
    updateProfile: (tab) => tab.updateProfile({ name: "Nina", image: undefined }),
    updatePreferences: (tab) => tab.updatePreferences({ twoStep: true }),
    signOutDevice: (tab) => tab.signOutDevice("phone"),
    addAccount: (tab) => tab.addAccount({ name: "Blue card", kind: "credit", opening: -40 }),
    updateAccount: (tab) => tab.updateAccount("savings", { name: "Rainy day", rate: 0.03 }),
    removeAccount: (tab) => tab.removeAccount("spare"),
    addRecurring: (tab) => tab.addRecurring({ ...monthly("Tidal Radio"), amount: 9 }),
    updateRecurring: (tab) => tab.updateRecurring("rent", { amount: 50, autopay: false }),
    stopRecurring: (tab) => tab.stopRecurring("water"),
    startWithNothing: (tab) => tab.startWithNothing(),
    restore: (tab) => tab.restore({ ...everything, goals: [goal("kite", 5)], limits: { Dining: 10 } }),
  }
  const NAMES = Object.keys(CHANGES)
  /** Those that take the place of everything. Until they are undone there is nothing else to see. */
  const WHOLE = ["startWithNothing", "restore"]
  /** What there is, whatever ids the store has made up for it. */
  const plain = (tab: Tab) => JSON.stringify(tab.now(), null, 1).replace(/"(txn|goal|added|card|monthly)-\w+"/g, '"an id"')

  test("and this tries them all", async () => {
    const others = ["KEEPS", "start", "close", "now", "reset", "isTwoStep", "exportState", "StoreProvider", "useAppState", "useHadKept", "useHasStarted", "useIsKept", "useStore"]
    expect(Object.keys(await aTab()).filter((name) => !others.includes(name)).sort()).toEqual([...NAMES].sort())
  })

  test.each([1, 23, 41, 60, 96])("order %#", async (seed) => {
    const place = (name: string) => (WHOLE.includes(name) ? -1 : ((NAMES.indexOf(name) + 1) * seed) % 97)
    const order = [...NAMES].sort((a, b) => place(a) - place(b))

    const tab = await aTab(everything)
    const undo = Object.fromEntries(NAMES.map((name) => [name, CHANGES[name]!(tab)]))
    const seen = order.map((name) => {
      undo[name]!()
      return plain(tab)
    })
    tab.close()

    for (const [i, after] of seen.entries()) {
      // What is left is as if the others had never been made.
      const undone = order.slice(0, i + 1)
      localStorage.setItem("halcyon-data", "null")
      const other = await aTab(everything)
      for (const name of NAMES) if (!undone.includes(name)) CHANGES[name]!(other)
      expect(after, `once ${undone.join(", ")} are undone`).toBe(plain(other))
      other.close()
    }
  })
})

describe("an account of your own", () => {
  const daily = { name: "Daily", kind: "checking", opening: 500, since: "2026-12-09" } as const

  test("is added with its card, and Undo takes both away", async () => {
    const { now, addAccount } = await aTab()
    const undo = addAccount(daily)
    const [account] = now().accounts
    expect(account).toMatchObject(daily)
    expect(now().cards).toMatchObject([{ name: "Daily card", kind: "debit", account: account!.id, frozen: false }])
    expect(now().cards[0]).not.toHaveProperty("monthlyLimit")
    undo()
    expect(now()).toEqual(loaded)
  })

  test("takes what was done with it since with it, when adding it is undone", async () => {
    const { now, addAccount, addTransactions, updateAccount, transfer, fillGoal } = await aTab()
    addAccount({ name: "Rainy", kind: "savings", opening: 50 })
    const before = now()
    const undo = addAccount(daily)
    const [to, from] = ids(now().accounts) as [string, string]
    updateAccount(from, { name: "Everyday" })
    addTransactions([{ ...bought("", "2026-12-09", -20), account: from }])
    transfer({ from, to, amount: 100 })
    fillGoal("boat", 5)
    undo()
    expect(now()).toEqual({ ...before, goals: [goal("boat", 105), goal("bike", 200), goal("home", 300)] })
  })

  test("has a card when it is one to spend from", async () => {
    const { now, addAccount } = await aTab()
    addAccount({ name: "Blue card", kind: "credit", opening: -40, limit: 2000 })
    expect(now().cards).toMatchObject([{ name: "Blue card", kind: "credit" }])
    addAccount({ name: "Rainy", kind: "savings", opening: 0 })
    addAccount({ name: "Later", kind: "brokerage", opening: 0 })
    expect(now().accounts).toHaveLength(3)
    expect(now().cards).toHaveLength(1)
  })

  later("is as it was on the next visit, without what it has none of", async () => {
    const before = await aTab()
    before.addAccount({ ...daily, limit: undefined, rate: undefined })
    const after = await aTab()
    expect(after.now()).toEqual(before.now())
    expect(Object.keys(after.now().accounts[0]!).sort()).toEqual(["id", "kind", "name", "opening", "since"])
  })

  test("can be changed, and its card goes by its new name unless it has one of its own", async () => {
    const { now, addAccount, updateAccount, updateCard } = await aTab()
    addAccount({ ...daily, rate: 0.02 })
    const { id } = now().accounts[0]!
    const undo = updateAccount(id, { name: "Everyday", rate: undefined })
    expect(now().accounts[0]).toEqual({ ...daily, id, name: "Everyday" })
    expect(now().cards[0]!.name).toBe("Everyday card")
    undo()
    expect(now().accounts[0]).toEqual({ ...daily, id, rate: 0.02 })
    expect(now().cards[0]!.name).toBe("Daily card")
    updateCard(now().cards[0]!.id, { name: "The blue one" })
    updateAccount(id, { name: "Everyday" })
    expect(now().cards[0]!.name).toBe("The blue one")
  })

  test("gives its new name to what is moved to it every month, unless that has one of its own", async () => {
    const { now, addAccount, updateAccount, addRecurring, updateRecurring } = await aTab()
    addAccount(daily)
    addAccount({ name: "Rainy", kind: "savings", opening: 50 })
    addAccount({ name: "Blue", kind: "credit", opening: 0 })
    const [account, rainy, blue] = ids(now().accounts) as [string, string, string]
    const monthly = { kind: "transfer", category: "Transfers", account, day: 5, amount: 9, autopay: true } as const
    addRecurring({ ...monthly, name: "Transfer to Rainy", to: rainy })
    addRecurring({ ...monthly, name: "Blue payment", to: blue })
    const names = () => now().recurring.map(({ name }) => name)
    const undo = updateAccount(rainy, { name: "House fund" })
    updateAccount(blue, { name: "Green" })
    updateAccount(account, { name: "Everyday" })
    expect(names()).toEqual(["Transfer to House fund", "Green payment"])
    undo()
    expect(names()).toEqual(["Transfer to Rainy", "Green payment"])
    updateRecurring(now().recurring[0]!.id, { name: "For a house" })
    updateAccount(rainy, { name: "House fund" })
    expect(names()).toEqual(["For a house", "Green payment"])
  })

  test("holds what it did when a transaction is found to be from another day", async () => {
    const { now, addAccount, addTransactions, updateTransaction } = await aTab()
    addAccount(daily)
    const account = now().accounts[0]!.id
    addTransactions([{ ...bought("", "2026-12-09", -27.8), account }])
    const { id } = now().transactions[0]!
    const holds = () => netWorthOn({ ...now(), accounts: now().accounts.slice(0, 1) })
    expect(holds()).toBe(472.2)
    // From before the account was added, and back again.
    const undo = updateTransaction(id, { date: "2026-12-05" })
    expect(holds()).toBe(472.2)
    updateTransaction(id, { date: "2026-09-05" })
    expect(holds()).toBe(472.2)
    updateTransaction(id, { date: "2026-12-09" })
    expect(holds()).toBe(472.2)
    // Its amount is another matter.
    updateTransaction(id, { amount: -20 })
    expect(holds()).toBe(480)
    undo()
    expect(holds()).toBe(480)
  })

  test("is removed with all that belongs to it, and brought back with it", async () => {
    const { now, addAccount, addTransactions, transfer, removeAccount } = await aTab()
    addAccount(daily)
    addAccount({ name: "Rainy", kind: "savings", opening: 50 })
    const [from, to] = ids(now().accounts) as [string, string]
    addTransactions([{ ...bought("", "2026-12-09", -20), account: from }])
    transfer({ from, to, amount: 100 })
    const before = now()
    const worth = (account: string) => netWorthOn({ ...now(), accounts: now().accounts.filter(({ id }) => id === account) })
    expect([worth(from), worth(to)]).toEqual([380, 150])

    const undo = removeAccount(from)
    expect(ids(now().accounts)).toEqual([to])
    expect(now().cards).toEqual([])
    // What was moved out of it is still in the other.
    expect(worth(to)).toBe(150)
    expect(now().transactions.filter((t) => t.account === from)).toEqual([])
    undo()
    expect(now()).toEqual(before)
  })
})

describe("what comes every month", () => {
  const accounts: Account[] = [
    { id: "daily", name: "Daily", kind: "checking", opening: 500 },
    { id: "rainy", name: "Rainy", kind: "savings", opening: 0 },
  ]
  const water = { name: "Water", kind: "bill", category: "Bills", account: "daily", day: 4, amount: 20, autopay: false } as const
  const from = { ...loaded, since: "2025-12-01", accounts }
  const paidIn = (state: State, month: string) => occurrences(state, month).map(({ due, status }) => [due, status])

  test("begins the day it is added, so that it is never late for what came before", async () => {
    const { now, addRecurring } = await aTab(from)
    const undo = addRecurring(water)
    expect(now().recurring).toMatchObject([{ ...water, from: "2026-12-09" }])
    expect(late(now())).toEqual([])
    expect(paidIn(now(), "2027-01")).toEqual([["2027-01-04", "due"]])
    undo()
    expect(now().recurring).toEqual([])
  })

  test("is changed from now on, and what has been paid stays as it was", async () => {
    const rent = { ...water, id: "rent", amounts: { "2026-12": 30 } }
    const paid = { ...bought("paid", "2026-12-04", -30), settles: "rent:2026-12" }
    const { now, updateRecurring } = await aTab({ ...from, since: "2026-12-01", recurring: [rent], transactions: [paid] })
    const undo = updateRecurring("rent", { amount: 25, amounts: undefined, day: 6 })
    expect(occurrences(now())).toMatchObject([{ due: "2026-12-06", status: "paid", amount: 30 }])
    expect(occurrences(now(), "2027-01")).toMatchObject([{ due: "2027-01-06", amount: 25 }])
    undo()
    expect(now().recurring).toEqual([rent])
  })

  test("is stopped from the first time it was not paid, and what has been paid stays paid", async () => {
    const paid = { ...bought("paid", "2026-10-04", -20), settles: "water:2026-10" }
    const start = { ...from, since: "2026-10-01", recurring: [{ ...water, id: "water" }], transactions: [paid] }
    const { now, stopRecurring } = await aTab(start)
    expect(late(now()).map(({ id }) => id)).toEqual(["water:2026-11", "water:2026-12"])
    const undo = stopRecurring("water")
    expect(late(now())).toEqual([])
    expect(paidIn(now(), "2026-10")).toEqual([["2026-10-04", "paid"]])
    expect(paidIn(now(), "2027-01")).toEqual([])
    undo()
    expect(now()).toEqual(start)
  })

  test("is paid out of its account, or into it", async () => {
    const pay = { ...water, id: "pay", name: "Pay", kind: "income", category: "Income", day: 9, amount: 900, autopay: true } as const
    const { now, payBill } = await aTab({ ...from, since: "2026-12-01", recurring: [{ ...water, id: "water" }, pay], transactions: [] })
    for (const item of occurrences(now())) payBill(item)
    expect(now().transactions.map(({ description, amount }) => [description, amount])).toEqual([
      ["Pay", 900],
      ["Water", -20],
    ])
    expect(paidIn(now(), "2026-12")).toEqual([
      ["2026-12-04", "paid"],
      ["2026-12-09", "paid"],
    ])
  })
})

describe("a transaction from before the first day", () => {
  const since = { ...loaded, since: "2026-12-01" }

  test("makes its day the first, until it is undone", async () => {
    const { now, addTransactions, updateTransaction } = await aTab(since)
    const undoAdding = addTransactions([bought("", "2026-11-20", -20)])
    expect(now().since).toBe("2026-11-20")
    undoAdding()
    expect(now().since).toBe("2026-12-01")
    const undoMoving = updateTransaction("tea", { date: "2026-10-03" })
    expect(now().since).toBe("2026-10-03")
    undoMoving()
    expect(now()).toEqual(since)
  })

  test("that was not from then after all, or goes, leaves the first day as it was", async () => {
    const { now, addTransactions, updateTransaction, removeTransactions, addAccount, removeAccount } = await aTab(since)
    addTransactions([bought("", "2025-12-08", -20)])
    const { id } = now().transactions.at(-1)!
    expect(now().since).toBe("2025-12-08")
    updateTransaction(id, { date: "2026-12-08" })
    expect(now().since).toBe("2026-12-01")
    updateTransaction(id, { date: "2026-11-08" })
    expect(now().since).toBe("2026-11-08")
    removeTransactions([id])
    expect(now().since).toBe("2026-12-01")
    addAccount({ name: "Old", kind: "savings", opening: 0, since: "2026-12-09" })
    const account = now().accounts[0]!.id
    addTransactions([{ ...bought("", "2026-10-10", -20), account }])
    expect(now().since).toBe("2026-10-10")
    removeAccount(account)
    expect(now().since).toBe("2026-12-01")
  })
})

describe("starting with nothing", () => {
  const some = {
    ...loaded,
    accounts: [{ id: "checking", name: "Checking", kind: "checking", last4: "1", institution: "A bank", opening: 500 }],
    securities: [{ symbol: "KITE", name: "Kite Labs", assetClass: "stocks", about: "Kites.", watched: true }],
    prices: { days: ["2026-12-08"], closes: { KITE: [42] } },
  } satisfies State

  test("clears everything but who you are and how you like things", async () => {
    const { now, startWithNothing, updatePreferences } = await aTab(some)
    updatePreferences({ twoStep: true })
    startWithNothing()
    // There is nothing to look back on before today.
    expect(now()).toEqual(
      aState({
        since: "2026-12-09",
        live: true,
        profile: loaded.profile,
        preferences: { ...loaded.preferences, twoStep: true },
        devices: loaded.devices,
      })
    )
  })

  test("can be undone, with what came after it", async () => {
    const { now, startWithNothing, addGoal } = await aTab(some)
    const undo = startWithNothing()
    addGoal({ name: "A kite", target: 50, saved: 0, monthly: 5 })
    expect(now().goals.map(({ name }) => name)).toEqual(["A kite"])
    undo()
    expect(now().goals.map(({ name }) => name)).toEqual(["boat", "bike", "home", "A kite"])
  })

  later("is nothing on the next visit too, and from the day it was done", async () => {
    const before = await aTab(some)
    before.startWithNothing()
    makeIt("2026-12-20")
    const after = await aTab({ ...some, today: "2026-12-20" })
    expect(after.now()).toEqual({ ...before.now(), today: "2026-12-20" })
  })
})

describe("the day it is", () => {
  const rent = { name: "Rent", kind: "bill", category: "Housing", day: 1, amount: 400, autopay: true } as const

  /** Begins with nothing on January 20, with an account, rent that pays itself, and a gym that does not. */
  async function someoneBegins() {
    makeIt("2027-01-20")
    const tab = await aTab()
    tab.startWithNothing()
    tab.addAccount({ name: "Daily", kind: "checking", opening: 1000, since: "2027-01-20" })
    const account = tab.now().accounts[0]!.id
    tab.addRecurring({ ...rent, account })
    tab.addRecurring({ ...rent, name: "Gym", day: 25, amount: 30, autopay: false, account })
    tab.close()
    return account
  }
  const list = (state: State) => state.transactions.map(({ date, description, amount }) => [date, description, amount])
  const kept = () => (JSON.parse(localStorage.getItem("halcyon-data")!) as { changes: { name: string }[] }).changes.map(({ name }) => name)

  test("is the one that was loaded, until someone begins with nothing", async () => {
    makeIt("2027-01-20")
    const { now, updateProfile, startWithNothing, reset } = await aTab()
    updateProfile({ name: "Nina" })
    expect((await aTab()).now()).toMatchObject({ today: "2026-12-09", since: loaded.since })
    const undo = startWithNothing()
    expect(now()).toMatchObject({ today: "2027-01-20", since: "2027-01-20" })
    undo()
    expect(now().today).toBe("2026-12-09")
    startWithNothing()
    reset()
    expect(now()).toEqual(loaded)
  })

  later("moves on between visits, and what pays itself is paid on the way", async () => {
    await someoneBegins()
    makeIt("2027-03-02")
    const { now } = await aTab()
    expect(now().today).toBe("2027-03-02")
    expect(list(now())).toEqual([
      ["2027-03-01", "Rent", -400],
      ["2027-02-01", "Rent", -400],
    ])
    expect(netWorthOn(now())).toBe(200)
    expect(late(now()).map(({ due }) => due)).toEqual(["2027-01-25", "2027-02-25"])
    // Nothing is paid twice, however often someone looks.
    const then = now()
    expect((await aTab()).now()).toEqual(then)
    makeIt("2027-03-03")
    expect((await aTab()).now()).toEqual({ ...then, today: "2027-03-03" })
  })

  later("moves on in a tab that was left open, and in the others", async () => {
    await someoneBegins()
    const [one, other] = [await aTab(), await aTab()]
    makeIt("2027-02-01")
    window.dispatchEvent(new Event("focus"))
    for (const { now } of [one, other]) expect([now().today, now().transactions.length]).toEqual(["2027-02-01", 1])
  })

  later("keeps what someone makes of what was paid", async () => {
    await someoneBegins()
    makeIt("2027-03-02")
    const { now, removeTransactions, updateTransaction } = await aTab()
    const [march, february] = ids(now().transactions) as [string, string]
    updateTransaction(february, { amount: -420 })
    removeTransactions([march])
    expect(list(now())).toEqual([["2027-02-01", "Rent", -420]])
    makeIt("2027-04-02")
    expect(list((await aTab()).now())).toEqual([
      ["2027-04-01", "Rent", -400],
      ["2027-02-01", "Rent", -420],
    ])
  })

  later("takes one place among what the browser keeps, however many pass", async () => {
    await someoneBegins()
    const before = kept()
    for (const day of ["2027-01-21", "2027-02-03", "2027-02-04", "2027-05-30"]) {
      makeIt(day)
      const tab = await aTab()
      expect(tab.now().today).toBe(day)
      tab.close()
    }
    expect(kept()).toEqual([...before, "passTime"])
    expect(list((await aTab()).now())).toHaveLength(4)
  })
})

describe("a great many changes", () => {
  const tea = (i: number) => bought("", "2026-12-09", -i / 4)

  later("come to what they would one by one, on the next visit too", async () => {
    const { now, addTransactions, close } = await aTab()
    for (let i = 1; i <= 450; i++) addTransactions([tea(i)])
    const amounts = (state: State) => state.transactions.map(({ amount }) => amount)
    expect(amounts(now())).toEqual([...Array.from({ length: 450 }, (_, i) => (i - 450) / 4), ...amounts(loaded)])
    const { changes } = JSON.parse(localStorage.getItem("halcyon-data")!) as { changes: object[] }
    expect(changes.length).toBeLessThanOrEqual(200)
    close()
    expect((await aTab()).now()).toEqual(now())
  })

  later("can be undone from the last", async () => {
    const { now, updateProfile, startWithNothing, addGoal } = await aTab()
    startWithNothing()
    const before: State[] = []
    const undo: (() => void)[] = []
    for (let i = 0; i < 230; i++) {
      before.push(now())
      undo.push(i % 2 ? updateProfile({ name: `Nina the ${i}th`, image: i % 4 === 1 ? undefined : "/nina.webp" }) : addGoal(goal("", i)))
    }
    for (let i = 229; i > 199; i--) {
      undo[i]!()
      expect(now()).toEqual(before[i])
    }
    // Nothing of what there was comes back with them.
    expect((await aTab()).now()).toMatchObject({ accounts: [], live: true })
  })
})

describe("a copy that is brought back", () => {
  const copy = { ...loaded, today: "2026-11-30", live: true, goals: [goal("kite", 5)], profile: { name: "Nina", email: "n@example.com" } }

  test("takes the place of everything, and the days since it was made pass", async () => {
    const { now, restore, removeGoal } = await aTab()
    removeGoal("boat")
    const undo = restore({ ...copy, transactions: copy.transactions.toReversed() })
    expect(now()).toEqual({ ...copy, today: "2026-12-09", transactions: [loaded.transactions[1], loaded.transactions[0], loaded.transactions[2]] })
    undo()
    expect(ids(now().goals)).toEqual(["bike", "home"])
  })

  later("is there on the next visit", async () => {
    const before = await aTab()
    before.restore(copy)
    expect((await aTab()).now()).toEqual({ ...copy, today: "2026-12-09" })
  })

  later("is of the day it was made, unless the days had begun to go by", async () => {
    makeIt("2027-05-05")
    const { now, restore } = await aTab()
    restore({ ...copy, live: undefined })
    expect(now().today).toBe("2026-11-30")
    restore(copy)
    expect(now().today).toBe("2027-05-05")
    makeIt("2027-05-06")
    expect((await aTab()).now().today).toBe("2027-05-06")
  })

  test("stays in its day for someone whose days go by", async () => {
    const { now, restore, startWithNothing } = await aTab()
    const { live, ...still } = copy
    expect(live).toBe(true)
    startWithNothing()
    restore(still)
    makeIt("2027-05-06")
    window.dispatchEvent(new Event("focus"))
    expect(now()).toEqual(still)
  })

  test("goes back as far as what is in it", async () => {
    const { now, restore } = await aTab()
    restore({ ...copy, since: "2026-12-01", today: "2026-12-09", transactions: [...copy.transactions, bought("old", "2026-11-11", -5)] })
    expect(now().since).toBe("2026-11-11")
  })
})

describe("a transfer has two sides", () => {
  const accounts: Account[] = [
    { id: "checking", name: "Checking", kind: "checking", last4: "1", institution: "A bank", opening: 500 },
    { id: "savings", name: "Savings", kind: "savings", last4: "2", institution: "A bank", opening: 0 },
  ]
  /** Moves $200 to savings, and says what each side of that looks like. */
  async function moved() {
    const tab = await aTab({ ...loaded, accounts })
    const undoTransfer = tab.transfer({ from: "checking", to: "savings", amount: 200 })
    const side = (account: string) => tab.now().transactions.find((t) => t.account === account && t.category === "Transfers")
    return { ...tab, undoTransfer, side, worth: () => netWorthOn(tab.now()) }
  }

  test("each knows the other", async () => {
    const { side, worth, undoTransfer, now } = await moved()
    const [out, into] = [side("checking")!, side("savings")!]
    expect([out.amount, into.amount]).toEqual([-200, 200])
    expect([out.otherSide, into.otherSide]).toEqual([into.id, out.id])
    expect(worth()).toBe(netWorthOn({ ...loaded, accounts }))
    undoTransfer()
    expect(now().transactions).toEqual(loaded.transactions)
  })

  test.each(["checking", "savings"])("deleting the one in %s deletes both, and Undo brings both back", async (account) => {
    const { side, now, removeTransactions } = await moved()
    const before = now().transactions
    const undo = removeTransactions([side(account)!.id])
    expect(now().transactions).toEqual(loaded.transactions)
    undo()
    expect(now().transactions).toEqual(before)
  })

  test.each(["checking", "savings"])("a new date or amount of the one in %s is the other's too", async (account) => {
    const { side, now, worth, updateTransaction } = await moved()
    const before = now().transactions
    const { id, amount } = side(account)!
    const undo = updateTransaction(id, { date: "2026-12-03", amount: amount * 2, note: "For the trip." })
    expect([side("checking")!.amount, side("savings")!.amount]).toEqual([-400, 400])
    expect([side("checking")!.date, side("savings")!.date]).toEqual(["2026-12-03", "2026-12-03"])
    expect(now().transactions.filter(({ note }) => note)).toHaveLength(1)
    expect(worth()).toBe(netWorthOn({ ...loaded, accounts }))
    undo()
    expect(now().transactions).toEqual(before)
  })

  test("each is called after the account that the other is in", async () => {
    const tab = await aTab({ ...loaded, accounts: [...accounts, { id: "spare", name: "Spare", kind: "checking", opening: 0 }] })
    tab.transfer({ from: "checking", to: "savings", amount: 200 })
    const side = (account: string) => tab.now().transactions.find((t) => t.account === account && t.category === "Transfers")!
    tab.updateTransaction(side("checking").id, { account: "spare" })
    expect(side("savings").description).toBe("Transfer from Spare")
    tab.updateTransaction(side("savings").id, { account: "checking" })
    expect(side("spare").description).toBe("Transfer to Checking")
    tab.updateTransaction(side("spare").id, { description: "Pocket money" })
    tab.updateTransaction(side("checking").id, { account: "savings" })
    expect(side("spare").description).toBe("Pocket money")
  })

  test("changing something else of one leaves the other as it was", async () => {
    const { side, updateTransaction } = await moved()
    const before = side("savings")
    updateTransaction(side("checking")!.id, { description: "Put by" })
    expect(side("savings")).toEqual(before)
  })
})

describe("what the browser keeps", () => {
  later("is there on the next visit", async () => {
    const before = await aTab()
    before.addTransactions([bought("", "2026-12-09", -20)])
    before.updateProfile({ image: undefined })
    const after = await aTab()
    expect(after.now()).toEqual(before.now())
    expect(after.now().profile).not.toHaveProperty("image")
  })

  later("has none of what was cleared, once someone has left", async () => {
    const { addTransactions, updateProfile, updatePreferences, startWithNothing, addGoal } = await aTab()
    addTransactions([{ ...bought("", "2026-12-09", -20), description: "Pawnshop" }])
    updateProfile({ name: "Nina P." })
    updatePreferences({ twoStep: true })
    startWithNothing()
    addGoal(goal("", 5))
    const kept = () => localStorage.getItem("halcyon-data")
    expect(kept()).toContain("Pawnshop")
    const { now, isTwoStep } = await aTab()
    expect(kept()).not.toContain("Pawnshop")
    expect(now()).toMatchObject({ accounts: [], transactions: [], goals: [{ saved: 5 }], live: true, profile: { name: "Nina P." } })
    expect(isTwoStep()).toBe(true)
  })

  test("is nothing to someone else", async () => {
    const { removeGoal } = await aTab()
    removeGoal("boat")
    const other = { ...loaded, profile: { name: "Tomas Novak", email: "tomas@example.com" } }
    expect((await aTab(other)).now()).toEqual(other)
  })

  later("is the same in every tab, and can be undone in each", async () => {
    const one = await aTab()
    const two = await aTab()
    const undo = one.removeGoal("boat")
    two.fillGoal("bike", 100)
    expect(one.now()).toEqual(two.now())
    undo()
    expect(one.now().goals.map(({ saved }) => saved)).toEqual([100, 300, 300])
    expect(two.now()).toEqual(one.now())
  })

  test("is no news to a tab that has gone", async () => {
    const [comes, goes] = [vi.spyOn(window, "addEventListener"), vi.spyOn(window, "removeEventListener")]
    const one = await aTab()
    one.close()
    expect(goes.mock.calls).toEqual(comes.mock.calls)
    const two = await aTab()
    two.removeGoal("boat")
    expect(one.now().goals).toHaveLength(3)
  })

  test.each([
    ["broken off", '{"version":2,"changes":[{"id"'],
    ["something else", "[1, 2, 3]"],
    ["from before", '{"version":1,"transactions":[]}'],
    ["without its changes", '{"version":2,"whose":"nina@example.com","changes":{"id":"1"}}'],
  ])("is nothing when it is %s", async (_, text) => {
    localStorage.setItem("halcyon-data", text)
    const { now, isTwoStep } = await aTab()
    expect(now()).toEqual(loaded)
    expect(isTwoStep()).toBe(false)
  })

  later("is left out where it makes no sense, and used where it does", async () => {
    const changes = [
      { id: "1", name: "fillGoal", given: ["boat", 50] },
      { id: "2", name: "addTransactions", given: [[{ id: "cake", amount: "a lot" }]] },
      { id: "3", name: "addTransactions", given: [] },
      { id: "4", name: "sellTheHouse", given: [] },
      { id: "5", name: "setLimits", given: [{ Dining: "all of it" }] },
      { id: "6", name: "updatePreferences", given: [null] },
      { id: "7", name: "updateProfile", given: [{ name: 7 }] },
      { id: "8" },
      null,
      { id: "9", name: "fillGoal", given: ["bike", 25] },
    ]
    localStorage.setItem("halcyon-data", JSON.stringify({ version: 2, whose: loaded.profile.email, changes }))
    const { now, isTwoStep, reset } = await aTab()
    expect(now().goals.map(({ saved }) => saved)).toEqual([150, 225, 300])
    expect({ ...now(), goals: [] }).toEqual({ ...loaded, goals: [] })
    expect(isTwoStep()).toBe(false)
    reset()
    expect(now()).toEqual(loaded)
  })

  later("says whether the sign-in page wants a code", async () => {
    const { isTwoStep, updatePreferences } = await aTab()
    expect(isTwoStep()).toBe(false)
    const undo = updatePreferences({ twoStep: true })
    updatePreferences({ alerts: loaded.preferences.alerts })
    expect(isTwoStep()).toBe(true)
    undo()
    expect(isTwoStep()).toBe(false)
  })
})
