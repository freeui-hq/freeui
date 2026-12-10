"use client"

import { CategoryMark } from "@/components/app/category-mark"
import { Panel } from "@/components/app/panel"
import { ViewAll } from "@/components/app/view-all"
import { openDialog } from "@/lib/dialogs"
import { accountName } from "@/lib/finance/balances"
import { ago, formatMoney, formatSigned } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

/** The latest transactions, each a button that opens it. */
export function RecentTransactions({ count = 7, className }: { count?: number; className?: string }) {
  const state = useAppState()
  const { transactions } = state
  return (
    <Panel title="Recent transactions" actions={<ViewAll href="/transactions" what="transactions" />} className={className}>
      {transactions.length ? null : (
        <p className="text-sm text-pretty text-muted-foreground">
          The latest ones show here. Add one, or bring in a file from your bank on the transactions page.
        </p>
      )}
      <ul className="-mx-2.5 -mb-2 flex flex-col">
        {transactions.slice(0, count).map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => openDialog({ kind: "transaction", transaction: t })}
              className="flex w-full items-center gap-3.5 rounded-xl px-2.5 py-2.5 text-start transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <CategoryMark category={t.category} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{t.description}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {t.category}, {accountName(state, t.account)}
                </span>
              </span>
              <span className="shrink-0 text-end">
                <span className={cn("block text-sm tabular-nums", t.amount > 0 ? "font-medium text-positive" : "")}>
                  {t.amount > 0 ? formatSigned(t.amount) : formatMoney(t.amount)}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {t.status === "pending" ? "Pending" : ago(t.date, state.today)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
