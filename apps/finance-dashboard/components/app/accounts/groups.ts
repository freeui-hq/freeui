import { accounts } from "@/lib/finance/balances"
import type { Account } from "@/lib/finance/types"

/** What people call each kind of account. */
export const KINDS: Record<Account["kind"], string> = {
  checking: "Checking",
  savings: "Savings",
  credit: "Credit card",
  brokerage: "Investments",
}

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
export const idsIn = (group: Group) =>
  accounts.filter(({ kind }) => GROUPS.find(({ id }) => id === group)?.kinds.includes(kind)).map(({ id }) => id)
