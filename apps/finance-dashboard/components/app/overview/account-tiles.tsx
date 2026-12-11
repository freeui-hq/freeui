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

/** A tile or, on a phone, a line of the list. */
const TILE =
  "flex size-full transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 @max-xl:items-center @max-xl:px-5 @max-xl:py-3 @max-xl:hover:bg-muted/60 @max-xl:focus-visible:ring-inset @xl:rounded-2xl @xl:border @xl:p-5 @xl:hover:border-ring/60"

/** Every account, each the way into its own page: tiles or, on a phone, one list. */
export function AccountTiles({ kinds }: { /** Only those of some kinds. */ kinds?: Account["kind"][] }) {
  const state = useAppState()
  const accounts = accountSummaries(state).filter(({ kind }) => !kinds || kinds.includes(kind))
  return (
    <ul
      aria-label="Accounts"
      className="grid grid-cols-1 @max-xl:divide-y @max-xl:overflow-hidden @max-xl:rounded-2xl @max-xl:border @max-xl:bg-card @max-xl:shadow-xs @xl:grid-cols-2 @xl:gap-4 @5xl:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]"
    >
      {accounts.map((account) => {
        const owes = account.kind === "credit"
        const { balance } = account
        return (
          <li key={account.id}>
            <Link href={accountHref(account.id)} className={cn(TILE, "justify-between gap-4 @xl:flex-col @xl:bg-card @xl:shadow-xs")}>
              <span className="flex justify-between text-sm @max-xl:min-w-0 @max-xl:flex-col @xl:items-baseline @xl:gap-3">
                <span className="truncate font-medium">{account.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{KINDS[account.kind]}</span>
              </span>
              <span className="flex items-end justify-between gap-4 @max-xl:shrink-0 @max-xl:text-end">
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block font-semibold tracking-tight @xl:text-2xl",
                      !owes && balance < 0 && "text-destructive"
                    )}
                  >
                    <NumberTicker value={owes ? Math.abs(balance) : balance} {...tickerMoney} />
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground @max-xl:justify-end @xl:mt-1">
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
                  className="h-9 w-20 shrink-0 @max-xl:hidden"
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
            className={cn(
              TILE,
              "min-h-12 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground @xl:min-h-16 @xl:justify-center @xl:border-dashed"
            )}
          >
            <Plus aria-hidden className="size-4" /> Add an account
          </button>
        </li>
      ) : null}
    </ul>
  )
}
