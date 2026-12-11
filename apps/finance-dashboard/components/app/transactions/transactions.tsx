"use client"

import * as React from "react"
import { Plus, ShoppingBasket, TrainFront, Upload, Utensils, X } from "lucide-react"

import { CategoryMark } from "@/components/app/category-mark"
import { Afloat, Empty } from "@/components/app/empty"
import { PageHeader } from "@/components/app/page-header"
import { Panel } from "@/components/app/panel"
import { TransactionsTable, type TransactionFilters } from "@/components/transactions-table"
import { Button } from "@/components/ui/button"
import { useAddress } from "@/lib/address"
import { CURRENCY, LOCALE } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { movedBy } from "@/lib/finance/accounts"
import { accountLabels, accountOf } from "@/lib/finance/balances"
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
  // A title like theirs, and a button like the others.
  "[&>div>h2]:text-sm [&>div>h2]:font-medium [&>div>h2]:tracking-normal",
  "[&>:first-child>button]:rounded-lg [&>:first-child>button]:px-2.5 [&>:first-child>button]:shadow-none dark:[&>:first-child>button]:border-input dark:[&>:first-child>button]:bg-input/30"
)

/** Every transaction, to find, look at, change, add and bring in. */
export function Transactions() {
  const state = useAppState()
  const { transactions } = state
  const [asked, ask] = useAddress()
  const [importing, setImporting] = React.useState(false)
  const { name, days, listed } = narrowed(asked, state)
  const account = accountOf(state, asked.get("account") ?? "")
  const labels = accountLabels(state)

  // Next.js keeps a page you leave, so a dialog left open would be open when you came back.
  React.useLayoutEffect(() => () => setImporting(false), [])

  const filters = {
    query: asked.get("q"),
    range: asked.get("range"),
    category: asked.get("category"),
    account: account && labels.get(account.id),
    direction: asked.get("type"),
    status: asked.get("status"),
  } as TransactionFilters

  function narrow({ query, range, category, account, direction, status }: TransactionFilters) {
    ask({
      q: query,
      range,
      category,
      account: state.accounts.find(({ id }) => labels.get(id) === account)?.id,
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

  const actions = (
    <>
      <Button variant="outline" size="lg" onClick={() => setImporting(true)}>
        <Upload data-icon="inline-start" /> Import
      </Button>
      <Button size="lg" onClick={() => openDialog({ kind: "transaction" })}>
        <Plus data-icon="inline-start" /> Add transaction
      </Button>
    </>
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Transactions"
        description={
          name || days ? (
            <span className="mt-2 flex flex-wrap gap-2 pointer-coarse:gap-y-4">
              {name ? <Clear what={name} onClick={() => ask({ name: null })} /> : null}
              {days ? <Clear what={formatPeriod(days)} onClick={() => ask({ month: null, from: null, to: null })} /> : null}
            </span>
          ) : (
            "Newest first. Open one for its receipt."
          )
        }
        actions={transactions.length ? actions : null}
      />
      {listed.length ? (
        <TransactionsTable
          // Another shop, or other days, begin at the first page.
          key={`${name} ${days?.from} ${days?.to}`}
          title="Activity"
          transactions={listed.map((t) => ({
            ...t,
            account: labels.get(t.account) ?? t.account,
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
      ) : transactions.length ? (
        <Panel title="No transactions match">
          <p className="text-sm text-pretty text-muted-foreground">
            Clear what they are narrowed to, above, and the rest show here.
          </p>
        </Panel>
      ) : (
        <Empty drawing={<Afloat icons={[ShoppingBasket, Utensils, TrainFront]} />} title="No transactions yet" action={actions}>
          What you spend and what you are paid shows here. Add it as you go, or bring in a file from your bank.
        </Empty>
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
