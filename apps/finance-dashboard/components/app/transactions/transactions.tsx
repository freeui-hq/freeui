"use client"

import * as React from "react"
import { Plus, Upload, X } from "lucide-react"

import { CategoryMark } from "@/components/app/category-mark"
import { PageHeader } from "@/components/app/page-header"
import { Panel } from "@/components/app/panel"
import { TransactionsTable, type TransactionFilters } from "@/components/transactions-table"
import { Button } from "@/components/ui/button"
import { useAddress } from "@/lib/address"
import { CURRENCY, LOCALE } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { movedBy } from "@/lib/finance/accounts"
import { accountName, accountOf } from "@/lib/finance/balances"
import { inAndOut } from "@/lib/finance/spending"
import { formatPeriod } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { ImportDialog } from "./import-dialog"
import { narrowed } from "./narrowed"

/** What fits FreeUI's table into this app. */
const LOOK = cn(
  // A card like the others, with the rows out to its edges. A phone has no room for a card in a card.
  "sm:rounded-2xl sm:border sm:bg-card sm:p-4 sm:shadow-xs sm:[&>[data-slot=data-table]]:-mx-4 sm:[&>[data-slot=data-table]]:-mb-4",
  "sm:[&>[data-slot=data-table]]:rounded-t-none sm:[&>[data-slot=data-table]]:rounded-b-2xl sm:[&>[data-slot=data-table]]:border-x-0 sm:[&>[data-slot=data-table]]:border-b-0",
  // A title like theirs.
  "[&>div>h2]:text-sm [&>div>h2]:font-medium [&>div>h2]:tracking-normal",
  // Less between the columns where there is hardly room for all five.
  "sm:@max-[46rem]:[&_:is(td,th):not(:first-child)]:ps-2 sm:@max-[46rem]:[&_:is(td,th):not(:last-child)]:pe-2",
  // On a phone, what is pending says so under its amount. Beside the category, it would leave that no room.
  "max-sm:[&_[data-transaction]_.border-dashed]:hidden max-sm:[&_td_.border-dashed]:inline-flex",
  "max-sm:[&_td>span:has(.border-dashed)]:flex-col-reverse max-sm:[&_td>span:has(.border-dashed)]:items-end max-sm:[&_td>span:has(.border-dashed)]:gap-1"
)

/** Every transaction, to find, look at, change, add and bring in. */
export function Transactions() {
  const state = useAppState()
  const { transactions } = state
  const [asked, ask] = useAddress()
  const [importing, setImporting] = React.useState(false)
  const { name, days, listed } = narrowed(asked, state)
  const account = accountOf(state, asked.get("account") ?? "")

  // Next.js keeps a page you leave, so a dialog left open would be open when you came back.
  React.useLayoutEffect(() => () => setImporting(false), [])

  const filters = {
    query: asked.get("q"),
    range: asked.get("range"),
    category: asked.get("category"),
    account: account?.name,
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

  /** What some of the list brought in and took out, as the other pages count it. For one account, a transfer does too. */
  function totals(some: { id: string }[]) {
    const ids = new Set(some.map(({ id }) => id))
    const own = listed.filter(({ id }) => ids.has(id))
    if (account) return movedBy(own)
    const { income, spending } = inAndOut(own)
    return { in: income, out: spending }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Transactions"
        description={
          name || days ? (
            <span className="mt-2 flex flex-wrap gap-2">
              {name ? <Clear what={name} onClick={() => ask({ name: null })} /> : null}
              {days ? <Clear what={formatPeriod(days)} onClick={() => ask({ month: null, from: null, to: null })} /> : null}
            </span>
          ) : (
            "Every account, newest first. Choose one for its receipt."
          )
        }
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
      {listed.length ? (
        <TransactionsTable
          // Another shop, or other days, begin at the first page.
          key={`${name} ${days?.from} ${days?.to}`}
          title="Activity"
          transactions={listed.map((t) => ({
            ...t,
            account: accountName(state, t.account),
            transfer: t.category === "Transfers" && !account,
          }))}
          mark={({ category }) => <CategoryMark category={category} className="size-8" />}
          totals={totals}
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
          className={LOOK}
        />
      ) : (
        <Panel title={transactions.length ? "No transactions match" : "No transactions yet"}>
          <p className="text-sm text-pretty text-muted-foreground">
            {transactions.length
              ? "Clear what they are narrowed to, above, and the rest show here."
              : "What you spend and what you are paid shows here. Add a transaction, or import a file from your bank."}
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
      className="inline-flex h-7 items-center gap-1 rounded-full bg-accent ps-3 pe-2 text-sm font-medium text-accent-foreground transition-colors outline-none hover:bg-accent/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {what}
      <X aria-hidden className="size-3.5" />
    </button>
  )
}
