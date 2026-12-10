"use client"

import * as React from "react"
import { FileUp } from "lucide-react"

import { CategoryMark } from "@/components/app/category-mark"
import { Field } from "@/components/app/field"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { toast } from "@/components/ui/toast-stack"
import { CATEGORIES } from "@/lib/categories"
import { accountName, accounts } from "@/lib/finance/balances"
import { readTransactions, type ImportResult } from "@/lib/finance/import"
import { formatDate, formatMoney, formatSigned } from "@/lib/format"
import { addTransactions, removeTransactions, useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

const DESTINATIONS = accounts.filter((account) => account.kind !== "brokerage")
const transactionsWord = (n: number) => (n === 1 ? "1 transaction" : `${n} transactions`)

/** What a bank's file looks like, for someone who has none to hand. */
const SAMPLE = `data:text/csv;charset=utf-8,${encodeURIComponent(
  [
    "Date,Description,Amount",
    "2026-12-08,Lantern Coffee,-5.25",
    "2026-12-07,Harbor Pharmacy,-14.80",
    "2026-12-06,Juniper Market,-63.12",
    "2026-12-05,Refund from Linden & Co,28.00",
  ].join("\n")
)}`

/** Brings in transactions from a bank's CSV file: choose it, look it over, add the ones wanted. */
export function ImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)] p-5 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Import transactions</DialogTitle>
          <DialogDescription>From a CSV file you downloaded from your bank. It stays in this browser.</DialogDescription>
        </DialogHeader>
        <Import onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function Import({ onDone }: { onDone: () => void }) {
  const known = useStore("transactions")
  const [file, setFile] = React.useState<{ name: string; result: ImportResult } | null>(null)
  const [left, setLeft] = React.useState<Set<number>>(new Set())
  const [account, setAccount] = React.useState("card")

  async function choose(chosen: File | undefined) {
    if (!chosen) return
    const result = readTransactions(await chosen.text(), known, CATEGORIES)
    setFile({ name: chosen.name, result })
    // What looks like it is already here is left out until someone says otherwise.
    setLeft(new Set(result.rows.flatMap((row, i) => (row.duplicate ? [i] : []))))
  }

  if (!file || file.result.error || !file.result.rows.length) {
    const problem = file ? (file.result.error ?? "None of the lines in it could be read as transactions.") : null
    return <FilePicker onChoose={choose} problem={problem && file ? `${file.name}: ${problem}` : null} />
  }

  const { rows, problems } = file.result
  const chosen = rows.filter((_, i) => !left.has(i))
  const duplicates = rows.filter((row) => row.duplicate).length

  function add() {
    const added = addTransactions(
      chosen.map(({ date, description, category, amount, note }) => ({
        date,
        description,
        category,
        account,
        amount,
        status: "posted",
        ...(note ? { note } : {}),
      }))
    )
    onDone()
    toast(`Added ${transactionsWord(added.length)}`, {
      description: `To ${accountName(account).toLowerCase()}.`,
      type: "success",
      action: { label: "Undo", onClick: () => removeTransactions(added.map((t) => t.id)) },
    })
  }

  return (
    <div className="flex min-h-0 flex-col gap-4">
      <p className="text-sm text-pretty text-muted-foreground" aria-live="polite">
        <span className="font-medium text-foreground">{file.name}</span> has {transactionsWord(rows.length)}.
        {duplicates ? ` ${duplicates === 1 ? "One looks" : `${duplicates} look`} like ${duplicates === 1 ? "one" : "ones"} you already have.` : ""}
        {problems.length
          ? ` ${problems.length === 1 ? `Line ${problems[0]!.line} was left out: ${problems[0]!.reason.toLowerCase()}` : `${problems.length} lines could not be read.`}`
          : ""}
      </p>

      <ul className="min-h-24 flex-1 overflow-y-auto rounded-xl border">
        {rows.map((row, i) => (
          <li key={i} className="border-b last:border-b-0">
            <label className={cn("flex items-center gap-3 px-3 py-2.5", left.has(i) && "text-muted-foreground")}>
              <Checkbox
                checked={!left.has(i)}
                onCheckedChange={(checked) => {
                  const next = new Set(left)
                  if (checked) next.delete(i)
                  else next.add(i)
                  setLeft(next)
                }}
              />
              <CategoryMark category={row.category} className="size-8" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{row.description}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {formatDate(row.date)}, {row.category}
                  {row.duplicate ? ", already here" : ""}
                </span>
              </span>
              <span className={cn("shrink-0 text-sm tabular-nums", row.amount > 0 && !left.has(i) && "font-medium text-positive")}>
                {row.amount > 0 ? formatSigned(row.amount) : formatMoney(row.amount)}
              </span>
            </label>
          </li>
        ))}
      </ul>

      <Field label="Add them to">
        {(control) => (
          <NativeSelect {...control} className="w-full" value={account} onChange={(event) => setAccount(event.target.value)}>
            {DESTINATIONS.map((each) => (
              <NativeSelectOption key={each.id} value={each.id}>
                {each.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </Field>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" size="lg" className="me-auto" onClick={() => setFile(null)}>
          Choose another
        </Button>
        <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
        <Button type="button" size="lg" disabled={!chosen.length} onClick={add}>
          {chosen.length ? `Add ${transactionsWord(chosen.length)}` : "Nothing chosen"}
        </Button>
      </div>
    </div>
  )
}

function FilePicker({ onChoose, problem }: { onChoose: (file: File | undefined) => void; problem: string | null }) {
  const [over, setOver] = React.useState(false)
  return (
    <div className="flex flex-col gap-3">
      <label
        onDragOver={(event) => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          onChoose(event.dataTransfer.files[0])
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-input px-6 py-10 text-center transition-colors hover:bg-muted/60",
          "has-focus-visible:border-ring has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50",
          over && "border-ring bg-accent"
        )}
      >
        <FileUp aria-hidden strokeWidth={1.5} className="mb-2 size-7 text-muted-foreground" />
        <span className="text-sm font-medium">Choose a file, or drop it here</span>
        <span className="text-sm text-muted-foreground">
          CSV, with a column each for the date, the description and the amount
        </span>
        <input
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={(event) => {
            onChoose(event.target.files?.[0])
            // Choosing the same file again should read it again.
            event.target.value = ""
          }}
        />
      </label>
      {problem ? (
        <p role="alert" className="text-sm text-pretty text-destructive">
          {problem}
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">
        None to hand?{" "}
        <a
          href={SAMPLE}
          download="sample-transactions.csv"
          className="rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          Download a sample
        </a>
      </p>
    </div>
  )
}
