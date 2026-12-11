import { describe, expect, test } from "vitest"

import { answer } from "@/lib/assistant/answer"
import { attention, notices } from "@/lib/finance/attention"
import { late, occurrences, upcomingBills } from "@/lib/finance/bills"
import { billTotals, canPay, isEstimate, leftToSpend } from "@/lib/finance/planning"
import type { Account, Card, Recurring, State, Transaction } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"

import { aState } from "./a-state"

const checking: Account = { id: "daily", name: "Daily", kind: "checking", last4: "1", institution: "A bank", opening: 9000 }

const recurring = (
  id: string,
  day: number,
  amount: number,
  more: Partial<Extract<Recurring, { kind: "bill" | "subscription" | "income" }>> = {}
): Recurring => ({ id, name: id, kind: "bill", category: "Bills", account: "daily", day, amount, autopay: true, ...more })

/** A payment of something recurring. */
const paid = (settles: string, date: string, amount: number): Transaction => ({
  id: settles,
  date,
  description: settles,
  category: "Bills",
  account: "daily",
  amount,
  status: "posted",
  settles,
})

/** December 9, with the bills and the payments a test is about. */
const state = (recurring: Recurring[], transactions: Transaction[] = [], more: Partial<State> = {}) =>
  aState({ accounts: [checking], recurring, transactions, ...more })

describe("a bill that has been paid", () => {
  const power = recurring("Power", 3, 105, { amounts: { "2026-11": 90, "2026-12": 96.4 } })
  const state12 = state(
    [power],
    [paid("Power:2026-12", "2026-12-02", -101.5), paid("Power:2026-11", "2026-11-04", -88)]
  )

  test("says what was paid, whatever it was expected to come to", () => {
    expect(occurrences(state12)[0]).toMatchObject({ status: "paid", amount: 101.5 })
    expect(occurrences(state12, "2026-11")[0]).toMatchObject({ status: "paid", amount: 88 })
    expect(billTotals(state12).paid.amount).toBe(101.5)
    expect(answer(["Did I pay Power?"], state12).text).toContain(formatMoney(101.5))
  })
  test("is no guess, even for a month nobody said an amount for", () => {
    const early = state([power], [paid("Power:2027-01", "2026-12-09", -105)])
    expect(occurrences(early, "2027-01").map(isEstimate)).toEqual([false])
    expect(occurrences(early, "2027-02").map(isEstimate)).toEqual([true])
  })
})

describe("what is late", () => {
  const savings: Account = { ...checking, id: "savings", name: "Savings", kind: "savings" }
  const debit: Card = {
    id: "debit",
    name: "Debit",
    last4: "1",
    holder: "Nina Petrova",
    expires: "08/29",
    kind: "debit",
    account: "daily",
    frozen: true,
    monthlyLimit: 1000,
    online: true,
    contactless: true,
    abroad: true,
  }
  const save: Recurring = {
    id: "Save",
    name: "Transfer to savings",
    kind: "transfer",
    category: "Transfers",
    account: "daily",
    to: "savings",
    day: 2,
    amount: 200,
    autopay: true,
  }
  const gym = recurring("Gym", 7, 39)
  const water = recurring("Water", 4, 20, { autopay: false })
  const pay = recurring("Pay", 1, 2650, { kind: "income", category: "Income" })
  const ids = (bills: { id: string }[]) => bills.map(({ id }) => id)
  const since = { since: "2026-12-01" }

  test("is the same for everyone who counts it", () => {
    const behind = state([gym, water, save, pay], [], { ...since, accounts: [checking, savings], cards: [debit] })
    const all = ["Save:2026-12", "Water:2026-12", "Gym:2026-12"]
    expect(ids(late(behind))).toEqual(all)
    expect(ids(billTotals(behind).overdue.bills)).toEqual(all)
    expect(attention(behind).flatMap((each) => (each.kind === "overdue" ? each.bill.id : []))).toEqual(all)
    expect(notices(behind).flatMap((each) => (each.kind === "failed" ? each.id : [])).sort()).toEqual(
      all.map((id) => `failed:${id}`).sort()
    )
    for (const name of ["Transfer to savings", "Water", "Gym"]) {
      expect(answer(["Is anything overdue?"], behind).text).toContain(name)
    }
    // Everything late is still to pay, and can be paid.
    expect(ids(billTotals(behind).toPay.bills)).toEqual(expect.arrayContaining(all))
    expect(late(behind).every((bill) => canPay(behind, bill))).toBe(true)
  })

  test("is not pay, which is expected", () => {
    const unpaid = state([pay], [], since)
    expect(occurrences(unpaid)).toMatchObject([{ due: "2026-12-01", status: "expected" }])
    expect(late(unpaid)).toEqual([])
  })

  test("is not what was due before the first day, which nobody knows about", () => {
    expect(late(state([gym], [], { since: "2026-12-08" }))).toEqual([])
    expect(occurrences(state([gym], [], { since: "2026-12-08" }))).toEqual([])
    expect(ids(late(state([gym], [], { since: "2026-12-07" })))).toEqual(["Gym:2026-12"])
    // A payment says that it was owed, and that it has been paid.
    expect(occurrences(state([gym], [paid("Gym:2026-12", "2026-12-08", -39)], { since: "2026-12-08" }))).toMatchObject([
      { status: "paid" },
    ])
  })

  test("stays late after the month it was due in", () => {
    const forgotten = state([gym], [paid("Gym:2026-12", "2026-12-07", -39)], { since: "2026-11-01" })
    expect(ids(late(forgotten))).toEqual(["Gym:2026-11"])
    expect(billTotals(forgotten)).toMatchObject({ count: 2, toPay: { amount: 39 }, overdue: { amount: 39 }, paid: { amount: 39 } })
    expect(ids(late(state([gym], [], { since: "2026-11-01" })))).toEqual(["Gym:2026-11", "Gym:2026-12"])
  })

  test("is blamed on a frozen card only when it was charged to one", () => {
    const behind = state([gym, water, save], [], { ...since, accounts: [checking, savings], cards: [debit] })
    const blamed = attention(behind).flatMap((each) => (each.kind === "overdue" && each.frozenCard ? each.bill.id : []))
    expect(blamed).toEqual(["Gym:2026-12"])
  })

  test("is gone into five at a time, and the rest are counted", () => {
    const many = state([gym], [], { since: "2026-01-01" })
    const found = attention(many)
    expect(found.filter((each) => each.kind === "overdue")).toHaveLength(5)
    expect(found).toContainEqual({ id: "more-overdue", kind: "more-overdue", count: 7 })
  })
})

test("what there is to pay, and what is paid, is of the month that is asked about", () => {
  const bills = [recurring("Rent", 1, 900), recurring("Gym", 7, 39), recurring("Phone", 28, 45, { autopay: false })]
  const december = [paid("Rent:2026-12", "2026-12-01", -900), paid("Rent:2027-01", "2026-12-09", -910)]
  const november = [paid("Rent:2026-11", "2026-11-01", -900), paid("Gym:2026-11", "2026-11-07", -39)]
  const found = state(bills, [...december, ...november], { since: "2026-11-01" })
  const totals = (month?: string) => {
    const { count, toPay, overdue, paid } = billTotals(found, month)
    return { count, toPay: toPay.amount, overdue: overdue.amount, paid: paid.amount }
  }
  // November's phone bill is late, and so is December's gym.
  expect(totals("2026-11")).toEqual({ count: 3, toPay: 45, overdue: 45, paid: 939 })
  expect(totals("2026-12")).toEqual({ count: 4, toPay: 129, overdue: 84, paid: 900 })
  expect(totals()).toEqual(totals("2026-12"))
  // January's rent was paid early.
  expect(totals("2027-01")).toEqual({ count: 3, toPay: 84, overdue: 0, paid: 910 })
})

describe("a card's payment", () => {
  const blue: Account = { id: "blue", name: "Blue", kind: "credit", opening: -420.75 }
  const payment = (day: number): Recurring => ({
    ...recurring("Pay", day, 0),
    kind: "transfer",
    category: "Transfers",
    to: "blue",
    from: "2026-12-09",
  })
  const move = (date: string, amount: number, settles?: string): Transaction => ({
    ...paid(settles ?? "", date, amount),
    id: date,
    category: "Transfers",
    account: "blue",
  })
  const buy = (date: string, amount: number): Transaction => ({ ...paid("", date, -amount), id: date, account: "blue" })
  const card = (day: number, transactions: Transaction[] = [], more: Partial<State> = {}) =>
    state([payment(day)], transactions, { since: "2026-12-09", accounts: [checking, blue], ...more })
  const inMonths = (found: State) =>
    ["2026-12", "2027-01", "2027-02"].flatMap((month) => occurrences(found, month).map(({ due, amount }) => [due, amount]))

  test("comes every month. The next one is for what the card owes, and nobody knows of the others", () => {
    expect(inMonths(card(5))).toEqual([["2027-01-05", 420.75], ["2027-02-05", 0]])
    expect(inMonths(card(22))).toEqual([["2026-12-22", 420.75], ["2027-01-22", 0], ["2027-02-22", 0]])
  })
  test("comes when the card owes nothing, too, and there is nothing to pay until it does", () => {
    const clear = card(22, [], { accounts: [checking, { ...blue, opening: 0 }] })
    expect(inMonths(clear).map(([, amount]) => amount)).toEqual([0, 0, 0])
    expect(upcomingBills(clear)).toEqual([])
    const waits = { ...clear, recurring: [{ ...payment(22), autopay: false }] }
    expect(occurrences(waits).map((bill) => canPay(waits, bill))).toEqual([false])
    expect(inMonths({ ...clear, today: "2026-12-23" })).toEqual([["2027-01-22", 0], ["2027-02-22", 0]])
  })
  test("that was made early leaves what is owed since to the next", () => {
    const early = card(22, [buy("2026-12-09", 30), move("2026-12-09", 420.75, "Pay:2026-12")])
    expect(inMonths(early)).toEqual([["2026-12-22", 420.75], ["2027-01-22", 30], ["2027-02-22", 0]])
  })
  test("is late until something is paid to the card, or the next one is due", () => {
    const missed = card(22, [buy("2026-12-28", 9)], { today: "2027-01-03" })
    expect(late(missed)).toMatchObject([{ id: "Pay:2026-12", amount: 420.75 }])
    expect(occurrences(missed, "2027-01")).toMatchObject([{ amount: 9 }])
    expect(late({ ...missed, transactions: [move("2027-01-02", 400), ...missed.transactions] })).toEqual([])
    const again = { ...missed, today: "2027-01-23" }
    expect(late(again)).toMatchObject([{ id: "Pay:2027-01", amount: 429.75 }])
  })
})

describe("pay", () => {
  const days = (day: number, ...months: string[]) =>
    months.flatMap((month) => occurrences(state([recurring("Pay", day, 2650, { kind: "income" })]), month).map(({ due }) => due))

  test("that would come on a weekend comes on the Monday", () => {
    expect(days(15, "2027-05", "2027-06")).toEqual(["2027-05-17", "2027-06-15"])
  })
  test("comes on the Friday when the Monday is in another month", () => {
    expect(days(31, "2027-01", "2027-02", "2027-03", "2027-07")).toEqual(["2027-01-29", "2027-02-26", "2027-03-31", "2027-07-30"])
  })
})

describe("what is to pay in the next thirty days", () => {
  const due = (found: State) => upcomingBills(found).map((bill) => bill.due)

  test("goes from anything late to the thirtieth day, and no further", () => {
    // From December 9 that is January 8.
    const days = [7, 8, 9, 10].map((day) => recurring(`On the ${day}th`, day, 10))
    expect(due(state(days, [], { since: "2026-12-08" }))).toEqual([
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
      "2027-01-07",
      "2027-01-08",
    ])
    // From January 31 that is March 2, past all of February.
    expect(due(state([recurring("Rent", 1, 900)], [], { today: "2027-01-31", since: "2027-01-31" }))).toEqual([
      "2027-02-01",
      "2027-03-01",
    ])
  })
  test("is what is owed, and not what has been paid, comes in or stays yours", () => {
    const card: Account = { ...checking, id: "card", name: "Card", kind: "credit", opening: -80 }
    const savings: Account = { ...checking, id: "savings", name: "Savings", kind: "savings" }
    const transfer = (to: string): Recurring => ({ ...recurring(to, 20, 50), kind: "transfer", to })
    const all = [
      recurring("Rent", 11, 900),
      recurring("Music", 12, 11, { kind: "subscription", account: "card" }),
      recurring("Gym", 13, 39),
      recurring("Pay", 15, 2650, { kind: "income" }),
      transfer("card"),
      transfer("savings"),
    ]
    const found = upcomingBills(
      state(all, [paid("Gym:2026-12", "2026-12-08", -39)], { since: "2026-12-01", accounts: [checking, card, savings] })
    )
    expect(found.map(({ id, amount }) => [id, amount])).toEqual([
      ["Rent:2026-12", 900],
      ["Music:2026-12", 11],
      ["card:2026-12", 80],
    ])
  })
})

describe("what is left to spend", () => {
  const left = (recurring: Recurring[], transactions: Transaction[], limit = 1000) =>
    leftToSpend(state(recurring, transactions, { since: "2026-11-01", limits: { Bills: limit } }))
  const rent = [recurring("Rent", 1, 600), recurring("Phone", 28, 45), recurring("Pay", 15, 2650, { kind: "income" })]
  const november = ["Rent:2026-11", "Phone:2026-11"].map((id) => paid(id, "2026-11-28", -1))

  test("sets aside what bills are still to take this month, late ones with them", () => {
    expect(left(rent, november)).toMatchObject({ spent: 0, setAside: 645, left: 355 })
    const december = [...november, paid("Rent:2026-12", "2026-12-01", -600)]
    expect(left(rent, december)).toMatchObject({ spent: 600, setAside: 45, left: 355 })
    // November's phone bill has not been paid, and will be.
    expect(left(rent, december.filter(({ id }) => id !== "Phone:2026-11"))).toMatchObject({ setAside: 90, left: 310 })
  })
  test("does not set aside pay, or money that stays yours", () => {
    const savings: Account = { ...checking, id: "savings", kind: "savings" }
    const move: Recurring = { ...recurring("Save", 20, 500), kind: "transfer", to: "savings" }
    const found = leftToSpend(state([move, rent[2]!], [], { accounts: [checking, savings], limits: { Bills: 100 } }))
    expect(found).toMatchObject({ setAside: 0, left: 100 })
  })
  test("can be less than nothing, and is then nothing a day", () => {
    expect(left(rent, november, 600)).toMatchObject({ left: -45, perDay: 0 })
  })
})
