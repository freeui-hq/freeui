import { accountsOf } from "@/lib/finance/balances"
import type { Account, State } from "@/lib/finance/types"

/** What people call each kind of account. */
export const KINDS: Record<Account["kind"], string> = {
  checking: "Checking",
  savings: "Savings",
  credit: "Credit card",
  brokerage: "Investments",
}

/** What tells an account from the others: "Halcyon, ending in 2210" or, when nothing does, what kind it is. */
export const markOf = ({ kind, institution, last4 }: Account) =>
  [institution, last4 && `ending in ${last4}`].filter(Boolean).join(", ") || KINDS[kind]

type Group = "cash" | "credit" | "investments"

/** The kinds of money, in the order the pages show them. */
export const GROUPS: { id: Group; label: string; kinds: Account["kind"][] }[] = [
  { id: "cash", label: "Cash", kinds: ["checking", "savings"] },
  { id: "credit", label: "Credit", kinds: ["credit"] },
  { id: "investments", label: "Investments", kinds: ["brokerage"] },
]

/** A colour for each, the same on every chart: cash is shallow water, investments are deep. */
export const COLORS: Record<Group, string> = {
  cash: "var(--chart-3)",
  credit: "var(--chart-2)",
  investments: "color-mix(in oklab, var(--chart-1) 70%, var(--sea))",
}

/** The ids of the accounts that hold a kind of money. */
export const idsIn = (state: State, group: Group) =>
  accountsOf(state, ...(GROUPS.find(({ id }) => id === group)?.kinds ?? [])).map(({ id }) => id)
