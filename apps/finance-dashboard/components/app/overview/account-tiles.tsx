"use client"

import Link from "next/link"

import { Change } from "@/components/app/change"
import { NumberTicker } from "@/components/ui/number-ticker"
import { Sparkline } from "@/components/ui/sparkline"
import { accountSummaries } from "@/lib/finance/balances"
import { tickerMoney } from "@/lib/format"
import { accountHref } from "@/lib/paths"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

const KINDS = { checking: "Checking", savings: "Savings", credit: "Credit card", brokerage: "Investments" }

/** Every account, each the way into its own page. */
export function AccountTiles() {
  const state = useAppState()
  if (!state.accounts.length) return null
  return (
    <ul aria-label="Accounts" className="grid gap-4 @xl:grid-cols-2 @5xl:grid-cols-4">
      {accountSummaries(state).map((account) => {
        const owes = account.kind === "credit"
        const { balance } = account
        return (
          <li key={account.id}>
            <Link
              href={accountHref(account.id)}
              className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs transition-colors outline-none hover:border-ring/60 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-medium">{account.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{KINDS[account.kind]}</span>
              </span>
              <span className="flex items-end justify-between gap-4">
                <span className="min-w-0">
                  <span
                    className={cn("block text-2xl font-semibold tracking-tight", !owes && balance < 0 && "text-destructive")}
                  >
                    <NumberTicker value={owes ? Math.abs(balance) : balance} {...tickerMoney} />
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    {owes && balance > 0 ? (
                      "In credit"
                    ) : (
                      <>
                        <Change value={account.change} goodWhen={owes ? "down" : "up"} />
                        in a month
                      </>
                    )}
                  </span>
                </span>
                <Sparkline
                  // What a card owes is below zero, and more of it should climb.
                  values={account.history.map((point) => (owes ? -point.value : point.value))}
                  color={owes ? "var(--muted-foreground)" : "var(--chart-1)"}
                  className="h-9 w-20 shrink-0"
                />
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
