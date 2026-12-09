import { TransactionsTable } from "@/registry/freeui/blocks/transactions-table"
import { today, transactions } from "@/registry/freeui/templates/finance-dashboard/data"

export const metadata = { title: "Transactions · Halcyon" }

export default function TransactionsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every account, newest first. Choose a row for its receipt.
        </p>
      </header>
      <TransactionsTable transactions={transactions} title="All transactions" today={today} pageSize={12} />
    </div>
  )
}
