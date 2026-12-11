"use client"

import * as React from "react"
import { FileUp } from "lucide-react"

import { CategoryMark } from "@/components/app/category-mark"
import { Field } from "@/components/app/field"
import { SwitchSetting } from "@/components/app/settings/setting"
import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { CATEGORIES, type Category } from "@/lib/categories"
import { openDialog } from "@/lib/dialogs"
import { accountName, accountOf, accountsOf } from "@/lib/finance/balances"
import { isSamePlace, readTransactions, type ImportedRow, type ImportResult, type Problem } from "@/lib/finance/import"
import { billsPaidBy } from "@/lib/finance/payments"
import type { Occurrence } from "@/lib/finance/types"
import { formatCount, formatDate, formatMoney, formatNumber, formatSigned } from "@/lib/format"
import { addTransactions, KEEPS, useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

/** As many transactions as are shown at first, and as many again each time more are wanted. A file can hold years. */
const PAGE = 100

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

/** The part of the dialog that scrolls, with room in it for a focus ring. */
const BODY = "-mx-5 -mt-1 flex min-h-0 flex-col overflow-y-auto px-5 pt-1"

const LINK = cn(
  "cursor-pointer rounded-sm font-medium text-accent-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50",
  // One of them is a label, which globals.css gives nothing around it to press.
  "relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-3.25"
)

/** Takes the focus as it comes, since what had it has gone. */
const focus = (element: HTMLElement | null) => element?.focus()

/** Brings in transactions from a bank's CSV file: choose it, look it over, add the ones wanted. */
export function ImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] p-5 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import transactions</DialogTitle>
          <DialogDescription>
            From a CSV file you downloaded from your bank.{KEEPS ? " It stays in this browser." : null}
          </DialogDescription>
        </DialogHeader>
        <Import onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

/** A row that is read from a file, and whether it is to be added. */
type Row = ImportedRow & { isWanted: boolean }

/** A file that has been read, and what was changed about it since. */
type Reading = Omit<ImportResult, "rows"> & { name: string; text: string; isTurned: boolean; account: string; rows: Row[] }

/** What a row is as a transaction. */
const draftOf = ({ date, description, merchant, category, amount, note }: Row, account: string) => ({
  date,
  description,
  ...(merchant ? { merchant } : {}),
  category,
  account,
  amount,
  status: "posted" as const,
  ...(note ? { note } : {}),
})

function Import({ onDone }: { onDone: () => void }) {
  const state = useAppState()
  const [file, setFile] = React.useState<Reading | null>(null)
  const [count, setCount] = React.useState(PAGE)
  const list = React.useRef<HTMLUListElement>(null)
  const accounts = accountsOf(state, "checking", "savings", "credit")

  function read(given: Pick<Reading, "name" | "text" | "isTurned" | "account">) {
    const { rows, ...rest } = readTransactions(given.text, state, given)
    // What looks like it is already here is left out until someone says otherwise.
    setFile({ ...given, ...rest, rows: rows.map((row) => ({ ...row, isWanted: !row.duplicate })) })
  }

  async function choose(chosen: File | undefined) {
    if (!chosen) return
    const account = file?.account ?? (accountsOf(state, "credit")[0] ?? accounts[0])?.id ?? ""
    read({ name: chosen.name, text: await chosen.text(), isTurned: false, account })
    setCount(PAGE)
  }

  function showMore() {
    setCount(count + PAGE)
    // On to the first of the new ones, once they are there.
    requestAnimationFrame(() => list.current?.querySelectorAll<HTMLElement>("[role=checkbox]")[count]?.focus({ preventScroll: true }))
  }

  if (!accounts.length) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="text-sm text-muted-foreground">There is no account to put them in yet.</p>
        <Button
          size="lg"
          onClick={() => {
            onDone()
            openDialog({ kind: "account" })
          }}
        >
          Add an account
        </Button>
      </div>
    )
  }

  if (!file?.rows.length) return <FilePicker onChoose={choose} failed={file} />

  const { name, isTurned, account, rows, problems } = file
  const isCard = accountOf(state, account)?.kind === "credit"
  const wanted = rows.filter((row) => row.isWanted)
  const drafts = wanted.map((row) => draftOf(row, account))
  const bills = billsPaidBy(state, drafts)
  const paidBy = new Map(wanted.map((row, i) => [row, bills[i]]))
  const duplicates = rows.filter((row) => row.duplicate).length
  const isMostlyIn = rows.filter((row) => row.amount > 0).length > rows.length / 2

  /** Changes a row. Others from the same place are what it is said to be, too. */
  const change = (row: Row, to: Partial<Row>) => {
    const isToo = (each: Row) => to.category && isSamePlace(each, row) && (to.category !== "Income" || each.amount > 0)
    setFile({ ...file, rows: rows.map((each) => (each === row || isToo(each) ? { ...each, ...to } : each)) })
  }

  function add() {
    const undo = addTransactions(drafts)
    onDone()
    toast(`Added ${formatCount(wanted.length, "transaction")}`, {
      description: `To ${accountName(state, account)}.`,
      type: "success",
      action: { label: "Undo", onClick: undo },
    })
  }

  return (
    <div className="flex min-h-0 flex-col">
      <div className={cn(BODY, "gap-4 pb-5")}>
        <p ref={focus} tabIndex={-1} aria-live="polite" className="text-sm text-pretty text-muted-foreground outline-none">
          <span className="font-medium text-foreground [overflow-wrap:anywhere]">{name}</span> has{" "}
          {formatCount(rows.length, "transaction")}.
          {duplicates === 1 ? " One looks like one you already have." : null}
          {duplicates > 1 ? ` ${formatNumber(duplicates)} look like ones you already have.` : null}
          {problems.length === 1 ? " One line could not be read, and is at the end." : null}
          {problems.length > 1 ? ` ${formatNumber(problems.length)} lines could not be read, and are at the end.` : null}{" "}
          <label className={LINK}>
            Choose another
            <FileInput onChoose={choose} />
          </label>
        </p>

        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          <Field label="Add them to">
            {(control) => (
              <NativeSelect
                {...control}
                className="w-full"
                value={account}
                onChange={(event) => read({ ...file, account: event.target.value })}
              >
                {accounts.map((each) => (
                  <NativeSelectOption key={each.id} value={each.id}>
                    {each.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            )}
          </Field>
          {/* Level with the label beside it. */}
          <div className="sm:-mt-0.75">
            <SwitchSetting
              label="Swap money in and out"
              description={
                isMostlyIn && !isTurned
                  ? "Most of these are money in. Some banks write what you spend that way."
                  : "For a bank that writes what you spend as money in."
              }
              checked={isTurned}
              onCheckedChange={(on) => read({ ...file, isTurned: on })}
            />
          </div>
        </div>

        <ul ref={list} className="rounded-xl border">
          {rows.slice(0, count).map((row, i) => (
            <ImportRow
              key={i}
              row={row}
              pays={paidBy.get(row)}
              isCard={isCard}
              today={state.today}
              onChange={(to) => change(row, to)}
            />
          ))}
        </ul>
        {rows.length > count ? (
          <Button type="button" variant="outline" size="lg" className="shrink-0" onClick={showMore}>
            Show more <span className="font-normal text-muted-foreground">{formatNumber(rows.length - count)} left</span>
          </Button>
        ) : null}

        {problems.length ? (
          <section>
            <h3 className="mb-2 text-sm font-medium">Could not be read</h3>
            <Unread problems={problems} />
          </section>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
        <Button type="button" size="lg" disabled={!wanted.length} onClick={add}>
          {wanted.length ? `Add ${formatCount(wanted.length, "transaction")}` : "Nothing chosen"}
        </Button>
      </div>
    </div>
  )
}

/** A transaction to add or to leave out, and what it counts as. */
function ImportRow({
  row,
  pays,
  isCard,
  today,
  onChange,
}: {
  row: Row
  /** The bill that it pays. */
  pays: Occurrence | undefined
  /** Whether it is to go on a credit card. */
  isCard: boolean
  today: string
  onChange: (to: Partial<Row>) => void
}) {
  const { date, description, merchant, category, amount, duplicate, isWanted } = row
  const isThisYear = date.slice(0, 4) === today.slice(0, 4)
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-3 py-2.5 last:border-b-0">
      <label className={cn("flex min-w-0 flex-1 basis-56 items-center gap-3", !isWanted && "text-muted-foreground")}>
        <Checkbox checked={isWanted} onCheckedChange={(isWanted) => onChange({ isWanted })} />
        <CategoryMark category={category} className="size-8 max-sm:hidden" />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-sm font-medium [overflow-wrap:anywhere]">{description}</span>
          <span className="block text-xs text-muted-foreground">
            {[
              formatDate(date, isThisYear ? "short" : "full"),
              pays ? `pays ${pays.recurring.name}, due ${formatDate(pays.due)}` : merchant,
              duplicate ? "already here" : "",
            ]
              .filter(Boolean)
              .join(", ")}
          </span>
        </span>
        <span className={cn("shrink-0 text-sm tabular-nums", amount > 0 && isWanted && "font-medium text-positive")}>
          {amount > 0 ? formatSigned(amount) : formatMoney(amount)}
        </span>
      </label>
      <NativeSelect
        aria-label={`Category of ${description}`}
        // Under the words on a phone, and a column of its own where there is room.
        className="w-36 max-sm:ms-7 max-sm:flex-1"
        value={category}
        disabled={!isWanted}
        onChange={(event) => onChange({ category: event.target.value as Category })}
      >
        {/* Nothing that goes out is income, and nor is what comes to a card. */}
        {CATEGORIES.filter((each) => each !== "Income" || (amount > 0 && !isCard)).map((each) => (
          <NativeSelectOption key={each}>{each}</NativeSelectOption>
        ))}
      </NativeSelect>
    </li>
  )
}

/** The lines that could not be read, and why. */
function Unread({ problems }: { problems: Problem[] }) {
  return (
    <ul className="divide-y rounded-xl border text-sm">
      {problems.map(({ line, text, reason }) => (
        <li key={line} className="px-3 py-2.5">
          <p>
            <span className="font-medium">Line {line}.</span> {reason}
          </p>
          <code className="mt-0.5 line-clamp-2 text-xs text-muted-foreground tabular-nums [overflow-wrap:anywhere]">{text}</code>
        </li>
      ))}
    </ul>
  )
}

type Choose = (file: File | undefined) => void

/** What a label opens to choose a file. */
function FileInput({ onChoose, ref }: { onChoose: Choose; ref?: React.Ref<HTMLInputElement> | undefined }) {
  return (
    <input
      ref={ref}
      type="file"
      accept=".csv,text/csv"
      className="sr-only"
      onChange={(event) => {
        onChoose(event.target.files?.[0])
        // Choosing the same file again should read it again.
        event.target.value = ""
      }}
    />
  )
}

function FilePicker({ onChoose, failed }: { onChoose: Choose; failed: Reading | null }) {
  const [over, setOver] = React.useState(false)
  return (
    <div className={cn(BODY, "-mb-1 gap-3 pb-1")}>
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
        <FileInput ref={failed ? focus : undefined} onChoose={onChoose} />
      </label>
      {failed ? (
        <p role="alert" className="text-sm text-pretty text-destructive">
          {failed.name}: {failed.error ?? "None of the lines in it could be read."}
        </p>
      ) : null}
      {failed?.problems.length ? <Unread problems={failed.problems} /> : null}
      <p className="text-sm text-muted-foreground">
        None to hand?{" "}
        <a href={SAMPLE} download="sample-transactions.csv" className={LINK}>
          Download a sample
        </a>
      </p>
    </div>
  )
}
