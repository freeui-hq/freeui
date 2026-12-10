"use client"

import * as React from "react"
import { Plus, Upload, X } from "lucide-react"

import { PageHeader } from "@/components/app/page-header"
import { Panel } from "@/components/app/panel"
import { TransactionsTable, type TransactionFilters } from "@/components/transactions-table"
import { Button } from "@/components/ui/button"
import { useAddress } from "@/lib/address"
import { CURRENCY, LOCALE } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { accountName, accountOf } from "@/lib/finance/balances"
import { formatPeriod } from "@/lib/format"
import { useAppState } from "@/lib/store"

import { ImportDialog } from "./import-dialog"
import { narrowed } from "./narrowed"

/** Every transaction, to find, look at, change, add and bring in. */
export function Transactions() {
  const state = useAppState()
  const { transactions } = state
  const [asked, ask] = useAddress()
  const [importing, setImporting] = React.useState(false)
  const { name, days, listed } = narrowed(asked, state)

  // Next.js keeps a page you leave, so a dialog left open would be open when you came back.
  React.useLayoutEffect(() => () => setImporting(false), [])

  const filters = {
    query: asked.get("q"),
    range: asked.get("range"),
    category: asked.get("category"),
    account: accountOf(state, asked.get("account") ?? "")?.name,
    direction: asked.get("type"),
    status: asked.get("status"),
  } as TransactionFilters

  function narrow({ query, range, category, account, direction, status }: TransactionFilters) {
    ask({
      q: query,
      range,
      category,
      account: state.accounts.find((each) => each.name === account)?.id,
      type: direction,
      status,
      // The table counts its range back from today, so it goes in place of other days.
      ...(range ? { month: null, from: null, to: null } : {}),
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Transactions"
        description="Every account, newest first. Choose one for its receipt."
        actions={
          <>
            <Button variant="outline" size="lg" onClick={() => setImporting(true)}>
              <Upload data-icon="inline-start" /> Import
            </Button>
            <Button size="lg" onClick={() => openDialog({ kind: "transaction" })}>
              <Plus data-icon="inline-start" /> Add transaction
            </Button>
          </>
        }
      />
      {transactions.length ? (
        <TransactionsTable
          // Another shop, or other days, begin at the first page.
          key={`${name} ${days?.from} ${days?.to}`}
          title="All transactions"
          description={
            name || days ? (
              <span className="flex flex-wrap gap-2">
                {name ? <Clear what={name} onClick={() => ask({ name: null })} /> : null}
                {days ? <Clear what={formatPeriod(days)} onClick={() => ask({ month: null, from: null, to: null })} /> : null}
              </span>
            ) : undefined
          }
          transactions={listed.map((t) => ({ ...t, account: accountName(state, t.account) }))}
          filters={filters}
          onFiltersChange={narrow}
          today={state.today}
          pageSize={15}
          currency={CURRENCY}
          locale={LOCALE}
          onEdit={({ id }) => {
            const transaction = transactions.find((t) => t.id === id)
            if (transaction) openDialog({ kind: "transaction", transaction })
          }}
        />
      ) : (
        <Panel title="No transactions yet">
          <p className="text-sm text-pretty text-muted-foreground">
            What you spend and what you are paid shows here. Add a transaction, or import a file from your bank.
          </p>
        </Panel>
      )}
      <ImportDialog open={importing} onOpenChange={setImporting} />
    </div>
  )
}

/** Something the list is narrowed to, and the way to the rest. */
function Clear({ what, onClick }: { what: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={`Clear ${what}`}
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-accent ps-3.5 pe-2.5 text-sm font-medium text-accent-foreground transition-colors outline-none hover:bg-accent/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {what}
      <X aria-hidden className="size-3.5" />
    </button>
  )
}
