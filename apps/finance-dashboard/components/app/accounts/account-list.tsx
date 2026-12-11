"use client"

import Link from "next/link"

import { Change } from "@/components/app/change"
import { Sparkline } from "@/components/ui/sparkline"
import { cardPayment, creditUsed, historyOf } from "@/lib/finance/accounts"
import { accountSummaries, lastDays, owedOn, type AccountSummary } from "@/lib/finance/balances"
import type { Account } from "@/lib/finance/types"
import { leastRange } from "@/lib/finance/waterline"
import { formatDate, formatMoney, formatPercent, formatRate, formatWhole } from "@/lib/format"
import { accountHref } from "@/lib/paths"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { Bar } from "./bar"
import { COLORS, GROUPS, markOf } from "./groups"

/** Every account, by the kind of money it holds, each a way into its page. */
export function AccountList() {
  const state = useAppState()
  const summaries = accountSummaries(state)
  return (
    <div className="flex min-w-0 flex-col divide-y self-start rounded-2xl border bg-card shadow-xs">
      {GROUPS.filter(({ kinds }) => summaries.some(({ kind }) => kinds.includes(kind))).map(({ id, label, kinds }) => (
        <section key={id} aria-label={label} className="px-5 pt-2 pb-2 first:pt-5">
          <h2 className="flex h-8 items-center gap-2 text-xs font-medium text-muted-foreground">
            <span aria-hidden className="size-2 rounded-[3px]" style={{ background: COLORS[id] }} />
            {label}
          </h2>
          <ul className="-mx-2.5">
            {summaries
              .filter((account) => kinds.includes(account.kind))
              .map((account) => (
                <li key={account.id}>
                  <Row account={account} color={COLORS[id]} />
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Row({ account, color }: { account: AccountSummary; color: string }) {
  const state = useAppState()
  const owes = account.kind === "credit"
  const { balance } = account
  const history = lastDays(historyOf(state, account), 90).map((point) => point.value)
  return (
    <Link
      href={accountHref(account.id)}
      // Not `prefetch`: on a static host Next.js takes a page's HTML for its data, and the link then leads nowhere.
      className="flex flex-col gap-3 rounded-xl px-2.5 py-3 transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <span className="flex items-center gap-4">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{account.name}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            {markOf(account)}
            {account.rate ? (
              <span className="rounded-full bg-accent px-2 py-px text-accent-foreground">
                <span className="tabular-nums">{formatRate(account.rate)}</span> a year
              </span>
            ) : null}
          </span>
        </span>
        <Sparkline
          values={history}
          minRange={leastRange(history, account.kind)}
          color={color}
          className="h-8 w-20 shrink-0 @max-sm:hidden"
        />
        <span className="w-30 shrink-0 text-end">
          <span className={cn("block text-sm font-semibold tabular-nums", !owes && balance < 0 && "text-destructive")}>
            {formatMoney(owes ? Math.abs(balance) : balance)}
            {owes ? (
              <span className="font-normal text-muted-foreground"> {balance > 0 ? "in credit" : "owed"}</span>
            ) : null}
          </span>
          {account.change === null || (owes && balance > 0) ? null : (
            <span className="mt-0.5 flex items-center justify-end gap-1 text-xs text-muted-foreground">
              <Change value={account.change} goodWhen={owes ? "down" : "up"} /> in a month
            </span>
          )}
        </span>
      </span>
      {owes ? <Credit account={account} /> : null}
    </Link>
  )
}

/** How much of a card's limit is used, and when it is paid off. */
function Credit({ account }: { account: AccountSummary }) {
  const state = useAppState()
  const { limit, used } = creditUsed(state, account)
  return (
    <span className="block">
      {limit > 0 ? <Bar value={used} color={COLORS.credit} /> : null}
      <span className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
        {limit > 0 ? (
          <span>
            <span className="tabular-nums">{formatPercent(used)}</span> of <span className="tabular-nums">{formatWhole(limit)}</span> used
          </span>
        ) : null}
        <Payment card={account} />
      </span>
    </span>
  )
}

/** When the card is paid off. */
function Payment({ card }: { card: Account }) {
  const state = useAppState()
  const payment = cardPayment(state, card)
  if (!payment) return owedOn(state, state.today, [card]) > 0 ? null : <span>Nothing to pay</span>
  const { status, due, amount, paidBy, next, recurring } = payment
  const sum = <span className="tabular-nums">{formatMoney(amount)}</span>
  if (paidBy) return <span>Paid on {formatDate(paidBy.date)}{next ? `, next on ${formatDate(next)}` : ""}</span>
  if (!amount) return <span>Nothing to pay</span>
  if (status === "overdue") return <span className="font-medium text-destructive">{sum} was due on {formatDate(due)}</span>
  return <span>{sum} {recurring.autopay ? "goes out" : "is due"} on {formatDate(due)}</span>
}
