"use client"

import * as React from "react"

import { DataTable, DataTableNotice, type Column } from "@/registry/freeui/ui/data-table"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

type Transaction = {
  id: string
  date: string
  description: string
  category: string
  account: keyof typeof ACCOUNTS
  amount: number
  status: "posted" | "pending"
}

const ACCOUNTS = {
  card: { name: "Halcyon card", last4: "4821" },
  checking: { name: "Everyday checking", last4: "2210" },
  savings: { name: "Rainy day savings", last4: "9034" },
}

const TRANSACTIONS: Transaction[] = [
  { id: "t15", date: "2026-12-09", description: "Lantern Coffee", category: "Dining", account: "card", amount: -6.5, status: "pending" },
  { id: "t14", date: "2026-12-08", description: "Pinewood Books", category: "Shopping", account: "card", amount: -23.99, status: "pending" },
  { id: "t13", date: "2026-12-08", description: "Juniper Market", category: "Groceries", account: "card", amount: -84.12, status: "posted" },
  { id: "t12", date: "2026-12-07", description: "Northline Transit", category: "Transport", account: "card", amount: -2.75, status: "posted" },
  { id: "t11", date: "2026-12-05", description: "Maple & Rye", category: "Dining", account: "card", amount: -48.3, status: "posted" },
  { id: "t10", date: "2026-12-04", description: "Kestrel Fitness", category: "Health", account: "card", amount: -39, status: "posted" },
  { id: "t10b", date: "2026-12-04", description: "Kestrel Fitness", category: "Health", account: "card", amount: -39, status: "posted" },
  { id: "t09", date: "2026-12-03", description: "Brightwater Utilities", category: "Bills", account: "checking", amount: -96.4, status: "posted" },
  { id: "t08", date: "2026-12-01", description: "Fernhill payroll", category: "Income", account: "checking", amount: 4250, status: "posted" },
  { id: "t07", date: "2026-12-01", description: "Cedar Lane Apartments", category: "Housing", account: "checking", amount: -2150, status: "posted" },
  { id: "t06", date: "2026-12-01", description: "Transfer to savings", category: "Transfer", account: "checking", amount: -500, status: "posted" },
  { id: "t05", date: "2026-11-30", description: "Savings interest", category: "Income", account: "savings", amount: 12.84, status: "posted" },
  { id: "t04", date: "2026-11-28", description: "Orbit Mobile", category: "Bills", account: "checking", amount: -45, status: "posted" },
  { id: "t03", date: "2026-11-27", description: "Harbor Pharmacy", category: "Health", account: "card", amount: -14.25, status: "posted" },
  { id: "t02", date: "2026-11-26", description: "Juniper Market", category: "Groceries", account: "card", amount: -62.47, status: "posted" },
  { id: "t01", date: "2026-11-25", description: "Lantern Coffee", category: "Dining", account: "card", amount: -5.25, status: "posted" },
]

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  signDisplay: "exceptZero",
})
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

// A true minus sign lines up with the plus and reads as "minus".
const formatAmount = (amount: number) => money.format(amount).replace("-", "−")

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((word) => /^[a-z]/i.test(word))
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("")

const COLUMNS: Column<Transaction>[] = [
  {
    id: "description",
    header: "Description",
    sortValue: (t) => t.description,
    cell: (t) => (
      <span className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground"
        >
          {initials(t.description)}
        </span>
        <span className="max-w-28 truncate font-medium sm:max-w-none">{t.description}</span>
      </span>
    ),
  },
  {
    id: "date",
    header: "Date",
    sortValue: (t) => Date.parse(t.date),
    cell: (t) => (
      <time dateTime={t.date} suppressHydrationWarning>
        {day.format(Date.parse(t.date))}
      </time>
    ),
    className: "text-muted-foreground",
  },
  { id: "category", header: "Category", sortValue: (t) => t.category, cell: (t) => t.category },
  {
    id: "account",
    header: "Account",
    hideBelow: "md",
    cell: (t) => (
      <>
        {ACCOUNTS[t.account].name}
        <span className="text-muted-foreground">
          {" "}
          <span aria-hidden>··</span>
          <span className="sr-only">ending in </span>
          {ACCOUNTS[t.account].last4}
        </span>
      </>
    ),
  },
  {
    id: "amount",
    header: "Amount",
    align: "end",
    sortValue: (t) => t.amount,
    cell: (t) => (
      <span className="inline-flex items-center gap-2">
        {t.status === "pending" ? (
          <span className="rounded-full border px-1.5 text-xs leading-5 font-medium text-muted-foreground">
            Pending
          </span>
        ) : null}
        <span suppressHydrationWarning className={t.amount > 0 ? "font-medium" : undefined}>
          {formatAmount(t.amount)}
        </span>
      </span>
    ),
  },
]

const button =
  "h-8 rounded-lg px-3 font-medium outline-none transition-[opacity,background-color] focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:h-11"
const outline = `${button} border bg-background shadow-xs hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50`
const primary = `${button} bg-primary bg-linear-to-b from-white/15 to-transparent text-primary-foreground shadow-xs inset-shadow-2xs inset-shadow-white/20 hover:opacity-90 dark:from-transparent dark:to-black/10`

/** The second of two equal charges, and what was decided about it. */
const DOUBLED = "t10b"
type Decision = "open" | "refund" | "keep"

function DoubleCharge({ decision, onDecide }: { decision: Decision; onDecide: (decision: Decision) => void }) {
  if (decision === "open")
    return (
      <DataTableNotice
        title="Kestrel Fitness charged this card twice, 4 minutes apart"
        description="Same membership, same $39.00. A refund takes about 5 days."
        actions={
          <>
            <button type="button" onClick={() => onDecide("keep")} className={outline}>
              Keep both
            </button>
            <button type="button" onClick={() => onDecide("refund")} className={primary}>
              Ask for refund
            </button>
          </>
        }
      />
    )
  return (
    <DataTableNotice
      tone={decision === "refund" ? "success" : "default"}
      title={decision === "refund" ? "Refund asked, $39.00 on its way back" : "Both charges kept"}
      description={
        decision === "refund"
          ? "It takes about 5 days, and is matched to this charge when it lands."
          : "You will not be asked about this one again."
      }
      actions={
        <button type="button" onClick={() => onDecide("open")} className={outline}>
          Undo
        </button>
      }
    />
  )
}

const EMPTY = (
  <span className="flex flex-col items-center gap-1">
    <span className="font-medium text-foreground">No transactions yet</span>
    <span>They show up here as soon as your accounts sync.</span>
  </span>
)

export default function DataTableDemo() {
  const [state, setState] = React.useState("data")
  const [opened, setOpened] = React.useState<Transaction | null>(null)
  const [selected, setSelected] = React.useState<string[]>([])
  const [expanded, setExpanded] = React.useState([DOUBLED])
  const [decision, setDecision] = React.useState<Decision>("open")
  const [reviewed, setReviewed] = React.useState<string[]>([])

  return (
    // Held at the top of the preview, so the switch stays under the pointer as the table changes height.
    <div className="flex w-full max-w-4xl flex-col gap-4 self-start">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-medium">Recent transactions</p>
          <p className="text-sm text-muted-foreground">
            {decision === "open" ? "1 charge needs you" : "Nothing needs you"}
          </p>
        </div>
        <SegmentedControl
          aria-label="Table state"
          size="sm"
          value={state}
          onValueChange={setState}
          options={[
            { value: "data", label: "Transactions" },
            { value: "loading", label: "Loading" },
            { value: "empty", label: "Empty" },
          ]}
        />
      </div>

      <DataTable
        caption="Recent transactions"
        columns={COLUMNS}
        rows={state === "empty" ? [] : TRANSACTIONS}
        getRowId={(t) => t.id}
        defaultSort={{ id: "date", direction: "desc" }}
        pageSize={8}
        pinFirstColumn
        loading={state === "loading"}
        empty={EMPTY}
        onRowClick={setOpened}
        activeRowId={opened?.id}
        renderDetail={(t) =>
          t.id === DOUBLED ? <DoubleCharge decision={decision} onDecide={setDecision} /> : null
        }
        expanded={expanded}
        onExpandedChange={setExpanded}
        rowClassName={(t) => (reviewed.includes(t.id) ? "text-muted-foreground" : undefined)}
        selected={selected}
        onSelectedChange={setSelected}
        selectedActions={
          <button
            type="button"
            onClick={() => {
              setReviewed([...reviewed, ...selected])
              setSelected([])
            }}
            className="h-7 shrink-0 rounded-md bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-2.5 font-medium text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Mark as reviewed
          </button>
        }
      />

      <p aria-live="polite" className="text-sm text-muted-foreground">
        {opened ? (
          <>
            Opened <span className="font-medium text-foreground">{opened.description}</span>,{" "}
            {formatAmount(opened.amount)} on {day.format(Date.parse(opened.date))}.
          </>
        ) : (
          "Choose a transaction to open it."
        )}
      </p>
    </div>
  )
}
