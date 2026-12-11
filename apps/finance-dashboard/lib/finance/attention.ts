import { accountName, accountsOf, balanceOn } from "./balances"
import { lastPay, late } from "./bills"
import { daysBetween, firstDay } from "./dates"
import { goalTotals } from "./goals"
import { budgetsFor, isOver, lastMonth, thisMonth } from "./spending"
import type { Account, Card, Occurrence, State } from "./types"

/** Something that wants doing, with what to say about it. The overview offers the way to do it. */
export type Attention =
  | { id: string; kind: "overdrawn"; account: Account; amount: number }
  | { id: string; kind: "overdue"; bill: Occurrence; days: number; frozenCard?: Card | undefined }
  | { id: string; kind: "more-overdue"; count: number }
  | { id: string; kind: "over-budget"; category: string; spent: number; limit: number }
  | { id: string; kind: "unassigned"; amount: number }

/** Below this, savings without a goal are not worth a mention, and nor are they to someone who has no goals. */
const SPARE = 250
/** As many late bills as there is room to go into. */
const ROOM = 5

/** The frozen card a bill could not be charged to. A bill you pay yourself is paid from the account, and so is a transfer. */
export const frozenCard = ({ cards }: State, { recurring: { kind, account, autopay } }: Occurrence) =>
  autopay && (kind === "bill" || kind === "subscription")
    ? cards.find((card) => card.frozen && card.account === account)
    : undefined

/** What needs looking at, the most pressing first. */
export function attention(state: State): Attention[] {
  const month = thisMonth(state)
  const overdrawn = accountsOf(state, "checking", "savings").flatMap((account): Attention[] => {
    const balance = balanceOn(state, account.id)
    return balance < 0 ? [{ id: `overdrawn:${account.id}`, kind: "overdrawn", account, amount: -balance }] : []
  })
  const bills = late(state)
  const overdue = bills.slice(0, ROOM).map(
    (bill): Attention => ({
      id: `overdue:${bill.id}`,
      kind: "overdue",
      bill,
      days: daysBetween(bill.due, state.today),
      frozenCard: frozenCard(state, bill),
    })
  )
  const more = bills.length - overdue.length
  const overBudget = budgetsFor(state, month)
    .filter(isOver)
    .map((budget): Attention => ({ id: `budget:${budget.category}:${month}`, kind: "over-budget", ...budget }))
  const { unassigned } = goalTotals(state)
  return [
    ...overdrawn,
    ...overdue,
    ...(more > 0 ? [{ id: "more-overdue", kind: "more-overdue", count: more } as const] : []),
    ...overBudget,
    ...(state.goals.length && unassigned >= SPARE ? [{ id: "unassigned", kind: "unassigned", amount: unassigned } as const] : []),
  ]
}

export type Notice =
  | { id: string; date: string; kind: "failed"; bill: Occurrence; frozenCard: Card | undefined }
  | { id: string; date: string; kind: "over-budget"; category: string; spent: number; limit: number; month: string }
  | { id: string; date: string; kind: "paid"; from: string; amount: number; account: string }

/** What the bell lists, newest first. */
export function notices(state: State): Notice[] {
  const failed = late(state).map(
    (bill): Notice => ({
      id: `failed:${bill.id}`,
      date: bill.due,
      kind: "failed",
      bill,
      frozenCard: frozenCard(state, bill),
    })
  )
  const month = lastMonth(state)
  const over = budgetsFor(state, month)
    .filter(isOver)
    .filter(({ category }) => (state.limitsSince?.[category] ?? month) <= month)
    .map(
      (budget): Notice => ({
        id: `over:${budget.category}:${month}`,
        date: firstDay(thisMonth(state)),
        kind: "over-budget",
        month,
        ...budget,
      })
    )
  const pay = lastPay(state)
  return [
    ...failed,
    ...over,
    ...(pay
      ? [{ id: `paid:${pay.id}`, date: pay.date, kind: "paid", from: pay.merchant ?? pay.description, amount: pay.amount, account: accountName(state, pay.account) } as const]
      : []),
  ].sort((a, b) => b.date.localeCompare(a.date))
}
