"use client"

import * as React from "react"
import { Plus, Upload } from "lucide-react"

import { PageHeader } from "@/components/app/page-header"
import { TransactionsTable } from "@/components/transactions-table"
import { Button } from "@/components/ui/button"
import { CURRENCY, LOCALE } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { accountName } from "@/lib/finance/balances"
import { useAppState } from "@/lib/store"

import { ImportDialog } from "./import-dialog"

/** Every transaction, to find, look at, change, add and bring in. */
export function Transactions() {
  const state = useAppState()
  const { transactions } = state
  const [importing, setImporting] = React.useState(false)

  // Next.js keeps a page you leave, so a dialog left open would be open when you came back.
  React.useLayoutEffect(() => () => setImporting(false), [])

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
      <TransactionsTable
        title="All transactions"
        transactions={transactions.map((t) => ({ ...t, account: accountName(state, t.account) }))}
        today={state.today}
        pageSize={15}
        currency={CURRENCY}
        locale={LOCALE}
        onEdit={({ id }) => {
          const transaction = transactions.find((t) => t.id === id)
          if (transaction) openDialog({ kind: "transaction", transaction })
        }}
      />
      <ImportDialog open={importing} onOpenChange={setImporting} />
    </div>
  )
}
