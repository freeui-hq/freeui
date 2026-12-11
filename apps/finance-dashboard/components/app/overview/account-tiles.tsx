"use client"

import Link from "next/link"
import { Plus } from "lucide-react"

import { Change } from "@/components/app/change"
import { NumberTicker } from "@/components/ui/number-ticker"
import { Sparkline } from "@/components/ui/sparkline"
import { openDialog } from "@/lib/dialogs"
import { accountSummaries } from "@/lib/finance/balances"
import type { Account } from "@/lib/finance/types"
import { leastRange } from "@/lib/finance/waterline"
import { tickerMoney } from "@/lib/format"
import { accountHref } from "@/lib/paths"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

const KINDS = { checking: "Checking", savings: "Savings", credit: "Credit card", brokerage: "Investments" }

/** As many accounts as there is a row for. With fewer, it ends in a place for another. */
const ROOM = 4

/** Every account, each the way into its own page. */
export function AccountTiles({ kinds }: { /** Only those of some kinds. */ kinds?: Account["kind"][] }) {
  const state = useAppState()
  const accounts = accountSummaries(state).filter(({ kind }) => !kinds || kinds.includes(kind))
  return (
    <ul
      aria-label="Accounts"
      className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @5xl:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]"
    >
      {accounts.map((account) => {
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
                    ) : account.change === null ? null : (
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
                  minRange={leastRange(account.history.map((point) => point.value), account.kind)}
                  color={owes ? "var(--muted-foreground)" : "var(--chart-1)"}
                  className="h-9 w-20 shrink-0"
                />
              </span>
            </Link>
          </li>
        )
      })}
      {accounts.length < ROOM ? (
        <li>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => openDialog({ kind: "account", account: kinds?.[0] })}
            className="flex size-full min-h-16 items-center justify-center gap-2 rounded-2xl border border-dashed p-5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:border-ring/60 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <Plus aria-hidden className="size-4" /> Add an account
          </button>
        </li>
      ) : null}
    </ul>
  )
}
