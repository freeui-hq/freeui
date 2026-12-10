import { accountName } from "./balances"
import { amountIn, occurrences } from "./bills"
import { daysBetween, firstDay } from "./dates"
import { goalTotals } from "./goals"
import { budgetsFor, lastMonth, thisMonth } from "./spending"
import type { Card, Occurrence, State } from "./types"

/** Something that wants doing, with what to say about it. The overview offers the way to do it. */
export type Attention =
  | { id: string; kind: "overdue"; bill: Occurrence; days: number; frozenCard?: Card }
  | { id: string; kind: "over-budget"; category: string; spent: number; limit: number }
  | { id: string; kind: "unassigned"; amount: number }

/** Below this, savings without a goal are not worth a mention. */
const SPARE = 250

/** What needs looking at, the most pressing first. */
export function attention(state: State): Attention[] {
  const month = thisMonth(state)
  const overdue = occurrences(state)
    .filter((bill) => bill.status === "overdue" && bill.recurring.kind !== "income")
    .map((bill): Attention => {
      // A payment from checking goes through the debit card, so a frozen card is why it failed.
      const frozenCard = state.cards.find((card) => card.frozen && card.account === bill.recurring.account)
      return {
        id: `overdue:${bill.id}`,
        kind: "overdue",
        bill,
        days: daysBetween(bill.due, state.today),
        ...(frozenCard ? { frozenCard } : {}),
      }
    })
  const overBudget = budgetsFor(state, month)
    .filter((budget) => budget.spent > budget.limit)
    .map((budget): Attention => ({ id: `budget:${budget.category}:${month}`, kind: "over-budget", ...budget }))
  const { unassigned } = goalTotals(state)
  return [
    ...overdue,
    ...overBudget,
    ...(unassigned >= SPARE ? [{ id: "unassigned", kind: "unassigned", amount: unassigned } as const] : []),
  ]
}

export type Notice =
  | { id: string; date: string; kind: "failed"; name: string; amount: number; frozen: boolean }
  | { id: string; date: string; kind: "over-budget"; category: string; spent: number; limit: number; month: string }
  | { id: string; date: string; kind: "paid"; from: string; amount: number; account: string }

/** What the bell lists, newest first. */
export function notices(state: State): Notice[] {
  const failed = occurrences(state)
    .filter((bill) => bill.status === "overdue" && bill.recurring.kind !== "income")
    .map(
      (bill): Notice => ({
        id: `failed:${bill.id}`,
        date: bill.due,
        kind: "failed",
        name: bill.recurring.name,
        amount: amountIn(bill.recurring, thisMonth(state)),
        frozen: state.cards.some((card) => card.frozen && card.account === bill.recurring.account),
      })
    )
  const month = lastMonth(state)
  const over = budgetsFor(state, month)
    .filter((budget) => budget.spent > budget.limit)
    .map(
      (budget): Notice => ({
        id: `over:${budget.category}:${month}`,
        date: firstDay(thisMonth(state)),
        kind: "over-budget",
        month,
        ...budget,
      })
    )
  const pay = state.transactions.find((t) => t.description === "Salary")
  return [
    ...failed,
    ...over,
    ...(pay
      ? [{ id: `paid:${pay.id}`, date: pay.date, kind: "paid", from: pay.merchant ?? pay.description, amount: pay.amount, account: accountName(state, pay.account) } as const]
      : []),
  ].sort((a, b) => b.date.localeCompare(a.date))
}
