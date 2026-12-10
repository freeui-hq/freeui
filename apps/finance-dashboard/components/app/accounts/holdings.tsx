"use client"

import Link from "next/link"

import { Change } from "@/components/app/change"
import { Panel } from "@/components/app/panel"
import { ViewAll } from "@/components/app/view-all"
import { Sparkline } from "@/components/ui/sparkline"
import { positions } from "@/lib/finance/investments"
import { formatMoney, formatPercent } from "@/lib/format"
import { useAppState } from "@/lib/store"

/** What the brokerage account is made of, each a way into its own page. */
export function Holdings() {
  const state = useAppState()
  return (
    <Panel title="Holdings" description="At today's close" actions={<ViewAll href="/investments" what="investments" />}>
      {state.holdings.length ? null : (
        <p className="text-sm text-muted-foreground">What you own shows here, with what it is worth.</p>
      )}
      <ul className="-mx-2.5 -mb-2 flex flex-col">
        {positions(state).map(({ symbol, name, value, weight, dayChange, history }) => (
          <li key={symbol}>
            <Link
              href={`/investments/${symbol.toLowerCase()}`}
              className="flex items-center gap-4 rounded-xl px-2.5 py-2.5 transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {symbol}, <span className="tabular-nums">{formatPercent(weight)}</span> of the account
                </span>
              </span>
              <Sparkline values={history} className="h-8 w-24 shrink-0 @max-sm:hidden" />
              <span className="w-28 shrink-0 text-end">
                <span className="block text-sm tabular-nums">{formatMoney(value)}</span>
                <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                  <Change value={dayChange} /> today
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
