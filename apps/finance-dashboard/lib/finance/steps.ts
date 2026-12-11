import type { Recurring, State } from "./types"

export type Step = "pay" | "bills" | "spending" | "budget" | "goal"

/** What someone with an account has still to add for every page to have something on it, in the order that tells them most. */
export function stillToAdd({ recurring, transactions, limits, goals }: State): Step[] {
  const comes = (...kinds: Recurring["kind"][]) => recurring.some(({ kind }) => kinds.includes(kind))
  const steps: [step: Step, isDone: boolean][] = [
    ["pay", comes("income")],
    ["bills", comes("bill", "subscription")],
    ["spending", transactions.length > 0],
    ["budget", Object.keys(limits).length > 0],
    ["goal", goals.length > 0],
  ]
  return steps.filter(([, isDone]) => !isDone).map(([step]) => step)
}
