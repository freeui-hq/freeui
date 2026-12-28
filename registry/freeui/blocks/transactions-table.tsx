"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { DataTable, type Column, type DataTableSort } from "@/registry/freeui/ui/data-table"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

export type Transaction = {
  id: string
  /** ISO date, such as "2026-11-03", or a date and time. A time without an offset is read as UTC. */
  date: string
  /** What the row says, such as "Juniper Market" or "Transfer to savings". */
  description: string
  /** Who was paid, or who paid you, when the description does not say. Its initials mark the row. */
  merchant?: string
  category: string
  /** The account's name as people know it, such as "Everyday checking". */
  account: string
  /** In major units: 12.5 is $12.50. Negative is money out. */
  amount: number
  status: "posted" | "pending"
  note?: string
  /** Moved between the person's own accounts, such as into savings or to pay off a card. It is listed like any other, and counts as neither money in nor money out. */
  transfer?: boolean
}

/** How far back the list reaches from today: 30 or 90 days, since January 1, or everything. */
export type TransactionRange = "30d" | "90d" | "year" | "all"

/**
 * What narrows the list. What is left out or empty narrows nothing, and neither does a range, a
 * direction or a status that is none of these, so text from the address is safe to pass.
 */
export type TransactionFilters = {
  /** The words in the search box. */
  query?: string
  range?: TransactionRange
  category?: string
  account?: string
  /** Only money in, or only money out. */
  direction?: "in" | "out"
  status?: Transaction["status"]
}

export interface TransactionsTableProps extends Omit<React.ComponentProps<"section">, "title"> {
  transactions: Transaction[]
  title?: string
  /** Line under the heading. */
  description?: React.ReactNode
  /** ISO date the ranges count back from. Defaults to the newest transaction's day, never the clock. */
  today?: string
  /** Rows per page. */
  pageSize?: number
  /** What narrows the list, for an app that keeps it, such as in the address. Without it the table keeps its own. */
  filters?: TransactionFilters
  /** Called with everything that narrows the list, after a short pause in changing it. */
  onFiltersChange?: (filters: TransactionFilters) => void
  /** What stands before each row and on its receipt, such as the category's icon, in place of the initials. Screen readers skip it. */
  mark?: (transaction: Transaction) => React.ReactNode
  /** What the listed transactions brought in and took out, for an app that counts it its own way, such as a refund as that much less spent. */
  totals?: (transactions: Transaction[]) => { in: number; out: number }
  /** Adds an Edit button to a transaction's receipt. It closes the receipt and calls this with the transaction. */
  onEdit?: (transaction: Transaction) => void
  currency?: string
  locale?: string
}

/** A transaction with its date read once: the time it names and that time's day in UTC, or NaN and "" when it names none. */
type Dated = Transaction & { time: number; day: string }

type Choice = "category" | "account" | "direction" | "status"

/** A row, by its transaction and, for when that is gone, how far down the page it was. */
type Place = { id: string; index: number }

/** The values each filter narrows the list by, or null where any text does. */
const FILTERS: Record<keyof TransactionFilters, string[] | null> = {
  query: null,
  range: ["30d", "90d", "year"],
  category: null,
  account: null,
  direction: ["in", "out"],
  status: ["posted", "pending"],
}

const NEWEST_FIRST: DataTableSort = { id: "date", direction: "desc" }

const RANGES: { value: TransactionRange; short: string; label: string }[] = [
  { value: "30d", short: "30D", label: "Last 30 days" },
  { value: "90d", short: "90D", label: "Last 90 days" },
  { value: "year", short: "YTD", label: "This year" },
  { value: "all", short: "All", label: "All time" },
]

const DAY = 86_400_000

const ICONS = {
  search: "M7 11.75a4.75 4.75 0 1 0 0-9.5 4.75 4.75 0 0 0 0 9.5ZM10.5 10.5l3.25 3.25",
  chevron: "m4 6 4 4 4-4",
  filters: "M2.5 4.5h11M4.5 8h7M6.5 11.5h3",
  download: "M8 2.5v8M4.75 7.5 8 10.75l3.25-3.25M3 13.5h10",
  close: "m4 4 8 8M12 4l-8 8",
  check: "m3.5 8.5 3 3 6-7",
}

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

// On a touch screen there are 44px to press, past the edges of what is seen. The insets say how far.
const touch = "relative pointer-coarse:after:absolute"

const pill = cn(
  touch,
  "pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.25",
  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border bg-background px-3.5 text-sm font-medium whitespace-nowrap shadow-xs transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50",
  "disabled:pointer-events-none disabled:opacity-50",
  focusRing
)

// Money in takes the theme's --positive. Without one it leans toward the primary colour, mixed with
// the text colour so small figures keep their contrast on light and dark cards alike. The sign says
// it too.
const moneyIn = "font-medium text-[color:var(--positive,color-mix(in_oklab,var(--primary)_70%,var(--foreground)))]"

// The bottom edge of the receipt, torn into small teeth.
const TORN_EDGE =
  "linear-gradient(black, black) top / 100% calc(100% - 0.5rem) no-repeat, conic-gradient(from -45deg at bottom, black 90deg, transparent 0deg) bottom / 1rem 0.5rem repeat-x"

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("size-4 shrink-0", className)}>
      <path d={d} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** The first letters of the first two capitalised words, so "Transfer to savings" is "T". */
function initials(name: string) {
  const words = name.match(/[\p{L}\p{N}]+/gu) ?? []
  const capitals = words.filter((word) => /^\p{Lu}/u.test(word))
  return (capitals.length ? capitals : words)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase()
}

function Initials({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground",
        className
      )}
    >
      {initials(name)}
    </span>
  )
}

function PendingBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full border border-dashed border-muted-foreground/50 px-1.5 text-xs font-medium text-muted-foreground",
        className
      )}
    >
      Pending
    </span>
  )
}

const subscribeNothing = () => () => {}

/** Text without the differences people do not type: case, accents, curly apostrophes, kinds of space. */
const fold = (text: string) => text.normalize("NFKD").replace(/\p{M}/gu, "").replaceAll("’", "'").toLowerCase()

/** The ways to write an amount, each after a space: " $1,250.00 $1250.00 1,250.00 1250.00". */
function spellings(amount: number, money: Intl.NumberFormat) {
  const parts = money.formatToParts(Math.abs(amount))
  const without = (...types: string[]) =>
    ` ${parts.flatMap((part) => (types.includes(part.type) ? [] : part.value)).join("")}`
  const symbol = ["currency", "literal"]
  const plain = Math.abs(amount).toFixed(money.resolvedOptions().maximumFractionDigits)
  return fold(`${without()}${without("group")}${without(...symbol)}${without(...symbol, "group")} ${plain}`)
}

// A date, alone or with a time and an optional offset: 2026-12-09, 2026-12-09T22:15:00 or 2026-12-09T22:15:00-05:00.
const ISO_DATE = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?)?$/

/**
 * The time an ISO date names, or NaN. A time without an offset is read as UTC, as a date alone is,
 * so the server and every browser agree on the day. Other formats, and days that do not exist such
 * as February 30, give NaN too, since engines read them differently.
 */
function timeOf(date: string) {
  const [, day = "", time, offset = "Z"] = ISO_DATE.exec(date) ?? []
  const midnight = Date.parse(day)
  if (!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0, 10) !== day) return Number.NaN
  return time ? Date.parse(`${day}T${time}${offset}`) : midnight
}

const dayOf = (time: number) => (Number.isFinite(time) ? new Date(time).toISOString().slice(0, 10) : "")

// A date that names no day shows a dash, and screen readers hear what it means.
const NO_DATE = (
  <>
    <span aria-hidden>–</span>
    <span className="sr-only">No date</span>
  </>
)

/** The first and last day of a range, as ISO dates, or null for everything. */
function rangeBounds(range: TransactionRange | undefined, today: string | undefined) {
  if (!range || !today) return null
  if (range === "year") return { from: `${today.slice(0, 4)}-01-01`, to: today }
  const days = range === "30d" ? 30 : 90
  return { from: new Date(Date.parse(today) - (days - 1) * DAY).toISOString().slice(0, 10), to: today }
}

/** Only what narrows the list, always in the same order. */
function narrowing(filters: TransactionFilters) {
  const names = Object.keys(FILTERS) as (keyof TransactionFilters)[]
  return Object.fromEntries(
    names.flatMap((name) => {
      const value = filters[name]
      return value && (FILTERS[name]?.includes(value) ?? true) ? [[name, value]] : []
    })
  ) as TransactionFilters
}

// Moving money between your own accounts brings none in and takes none out.
const cameIn = (t: Transaction) => t.amount > 0 && !t.transfer
const wentOut = (t: Transaction) => t.amount < 0 && !t.transfer

function inAndOut(transactions: Transaction[]) {
  const sum = (some: Transaction[]) => some.reduce((total, t) => total + t.amount, 0)
  return { in: sum(transactions.filter(cameIn)), out: 0 - sum(transactions.filter(wentOut)) }
}

function matches(
  transaction: Dated,
  filters: TransactionFilters,
  words: string[],
  bounds: { from: string; to: string } | null,
  money: Intl.NumberFormat
) {
  const { day } = transaction
  if (bounds && (!day || day < bounds.from || day > bounds.to)) return false
  if (filters.category && transaction.category !== filters.category) return false
  if (filters.account && transaction.account !== filters.account) return false
  if (filters.direction === "in" && !cameIn(transaction)) return false
  if (filters.direction === "out" && !wentOut(transaction)) return false
  if (filters.status && transaction.status !== filters.status) return false
  if (!words.length) return true
  const { description, merchant, category, account, note } = transaction
  const text = fold([description, merchant, category, account, note].join(" "))
  // A word is found anywhere in the text, and an amount by how it starts.
  const amount = words.some((word) => /\p{Nd}/u.test(word)) ? spellings(transaction.amount, money) : ""
  return words.every((word) => text.includes(word) || amount.includes(` ${word}`))
}

// Quoted when it holds a comma, a quote or a line break.
const quote = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value)
// Spreadsheets run text that starts with =, +, - or @ as a formula, so such text gets an apostrophe.
const text = (value = "") => quote(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value)

function download(filename: string, contents: string) {
  // The byte order mark tells spreadsheet apps the file is UTF-8, so accents survive.
  const url = URL.createObjectURL(new Blob(["\uFEFF", contents], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  // Once the download has the file, the URL can go.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** A filter as a pill: the native select sits invisibly on top, so keyboards, phones and screen readers get the real control. */
function FilterSelect({
  label,
  all,
  value,
  options,
  onChange,
}: {
  label: string
  all: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  const selected = options.find((option) => option.value === value)
  return (
    <div
      className={cn(
        "relative inline-flex h-9 min-w-0 items-center justify-between gap-1.5 rounded-full border px-3.5 text-sm whitespace-nowrap shadow-xs transition-colors",
        "has-[select:focus-visible]:ring-[3px] has-[select:focus-visible]:ring-ring/50",
        selected
          ? "border-transparent bg-accent font-medium text-accent-foreground"
          : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <span aria-hidden className="truncate">
        {selected?.label ?? label}
      </span>
      <Icon d={ICONS.chevron} className="size-3.5 opacity-70" />
      <select
        aria-label={label}
        value={selected ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full opacity-0 outline-none pointer-coarse:-top-1.25 pointer-coarse:h-11"
      >
        <option value="">{all}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3">
      {/* The dotted leader fills the space between the label and its value, as on a receipt. */}
      <dt className="flex flex-1 items-baseline gap-3 whitespace-nowrap text-muted-foreground after:min-w-4 after:flex-1 after:border-b after:border-dotted after:border-muted-foreground/40">
        {label}
      </dt>
      <dd className="min-w-0 text-end font-medium break-words">{children}</dd>
    </div>
  )
}

/**
 * A page of transactions: search, filters and a date range above a sortable, paginated table.
 * A row opens its receipt in a dialog, and the rows that match download as CSV.
 */
export function TransactionsTable({
  transactions,
  title = "Transactions",
  description,
  today: todayProp,
  pageSize = 10,
  filters: givenFilters,
  onFiltersChange,
  mark,
  totals = inAndOut,
  onEdit,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: TransactionsTableProps) {
  const id = React.useId()
  const hydrating = React.useSyncExternalStore(subscribeNothing, () => false, () => true)
  const [ownFilters, setOwnFilters] = React.useState<TransactionFilters>({})
  // What someone has just typed or chosen. The list follows it at once, and the app hears of it
  // after a pause: Safari stops a page that changes its address 100 times in ten seconds.
  const [draft, setDraft] = React.useState<TransactionFilters | null>(null)
  const pause = React.useRef<number | undefined>(undefined)
  const filters = draft ?? narrowing(givenFilters ?? ownFilters)
  const [sort, setSort] = React.useState(NEWEST_FIRST)
  const [filtersOpen, setFiltersOpen] = React.useState(false)
  const [openedAt, setOpenedAt] = React.useState<Place | null>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const resultsRef = React.useRef<HTMLParagraphElement>(null)
  const tableRef = React.useRef<HTMLDivElement>(null)
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const pressedBackdrop = React.useRef(false)
  // The transaction to edit once its receipt has closed.
  const editing = React.useRef<Transaction | undefined>(undefined)
  // The row that has focus, or that gets it back once what Edit opened has closed.
  const place = React.useRef<Place | null>(null)

  // Every date is read once, and the table shows, filters, sorts and marks up that reading.
  const dated: Dated[] = transactions.map((t) => {
    const time = timeOf(t.date)
    return { ...t, time, day: dayOf(time) }
  })
  const newest = dated.reduce((day, t) => (t.day > day ? t.day : day), "")
  const today = dayOf(timeOf(todayProp ?? "")) || newest || undefined
  const currencyFormat: Intl.NumberFormatOptions = { style: "currency", currency }
  const money = new Intl.NumberFormat(locale, currencyFormat)
  // An amount is found without its sign, so one copied from the table is found too.
  const words = fold(filters.query ?? "")
    .split(/\s+/)
    .map((word) => word.replace(/^[+−-]/, ""))
    .filter(Boolean)
  const bounds = rangeBounds(filters.range, today)
  const shown = dated.filter((t) => matches(t, filters, words, bounds, money))
  const filtering = Object.keys(filters).length > 0
  const opened = dated.find((t) => t.id === openedAt?.id)
  const isOpen = opened !== undefined

  const collator = new Intl.Collator(locale, { numeric: true })
  const count = new Intl.NumberFormat(locale)
  const signed = new Intl.NumberFormat(locale, { ...currencyFormat, signDisplay: "exceptZero" })
  const digits = signed.resolvedOptions().maximumFractionDigits ?? 2
  const shortDate = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" })
  const shortDateYear = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
  const longDate = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" })

  // A true minus sign lines up with the plus and reads as minus.
  const formatAmount = (amount: number) => signed.format(amount).replace("-", "−")
  const renderDate = (t: Dated, format?: Intl.DateTimeFormat) =>
    t.day ? (
      <time dateTime={t.day} suppressHydrationWarning>
        {(format ?? (t.day.slice(0, 4) === today?.slice(0, 4) ? shortDate : shortDateYear)).format(t.time)}
      </time>
    ) : (
      NO_DATE
    )

  // What an app narrows the list to is a choice too, even where no transaction has it. Browsers may
  // order text another way than the server did, so React hydrates the choices unsorted.
  const listed = (values: string[], chosen: string | undefined) => {
    const unique = [...new Set(chosen ? [...values, chosen] : values)]
    return (hydrating ? unique : unique.sort(collator.compare)).map((value) => ({ value, label: value }))
  }
  const choices: { key: Choice; label: string; all: string; options: { value: string; label: string }[] }[] = [
    {
      key: "category",
      label: "Category",
      all: "All categories",
      options: listed(transactions.map((t) => t.category), filters.category),
    },
    {
      key: "account",
      label: "Account",
      all: "All accounts",
      options: listed(transactions.map((t) => t.account), filters.account),
    },
    {
      key: "direction",
      label: "Type",
      all: "Money in and out",
      options: [
        { value: "in", label: "Money in" },
        { value: "out", label: "Money out" },
      ],
    },
    {
      key: "status",
      label: "Status",
      all: "Any status",
      options: [
        { value: "posted", label: "Posted" },
        { value: "pending", label: "Pending" },
      ],
    },
  ]
  const activeChoices = choices.filter((choice) => filters[choice.key]).length

  const total = totals(shown)
  const noun = (n: number) => (n === 1 ? "transaction" : "transactions")
  const summary =
    shown.length === transactions.length
      ? `${count.format(shown.length)} ${noun(shown.length)}`
      : `${count.format(shown.length)} of ${count.format(transactions.length)} ${noun(transactions.length)}`

  // Columns hide by the block's width rather than the window's, since a sidebar takes some of that.
  const columns: Column<Dated>[] = [
    {
      id: "description",
      header: "Description",
      sortValue: (t) => t.description,
      cell: (t) => (
        <span data-transaction={t.id} className="flex items-center gap-3">
          {mark ? (
            <span aria-hidden className="grid size-8 shrink-0 place-content-center">
              {mark(t)}
            </span>
          ) : (
            <Initials name={t.merchant ?? t.description} />
          )}
          {/* On phones the text gets the width the amount leaves it. */}
          <span className="flex max-w-[calc(100cqi-11.5rem)] min-w-0 flex-col @xl:max-w-40 @3xl:max-w-48 @4xl:max-w-72">
            <span className="truncate font-medium">{t.description}</span>
            {/* Date and category move under the description where their columns hide. */}
            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground @xl:hidden">
              <span className="shrink-0">{renderDate(t)}</span>
              <span aria-hidden>·</span>
              <span className="truncate">{t.category}</span>
            </span>
          </span>
        </span>
      ),
    },
    {
      id: "date",
      header: "Date",
      // A transaction without a date goes last in either direction.
      sortValue: (t) =>
        t.day ? t.time : sort.direction === "desc" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      cell: (t) => renderDate(t),
      className: "text-muted-foreground @max-xl:hidden",
    },
    {
      id: "category",
      header: "Category",
      sortValue: (t) => t.category,
      cell: (t) => t.category,
      className: "@max-xl:hidden",
    },
    {
      id: "account",
      header: "Account",
      sortValue: (t) => t.account,
      cell: (t) => t.account,
      className: "text-muted-foreground @max-[43.5rem]:hidden",
    },
    {
      id: "amount",
      header: "Amount",
      align: "end",
      sortValue: (t) => t.amount,
      cell: (t) => (
        // On phones the badge goes under the amount. Beside the category it would leave that no room.
        <span className="inline-flex flex-col-reverse items-end gap-1 @xl:flex-row @xl:items-center @xl:gap-2">
          {t.status === "pending" ? <PendingBadge /> : null}
          <span suppressHydrationWarning className={t.amount > 0 ? moneyIn : undefined}>
            {formatAmount(t.amount)}
          </span>
        </span>
      ),
    },
  ]

  function changeFilters(next: TransactionFilters) {
    const narrowed = narrowing(next)
    setDraft(narrowed)
    window.clearTimeout(pause.current)
    pause.current = window.setTimeout(() => {
      // Routers change the address in a transition. With the draft in it too, the search box never
      // goes back to the old words in between.
      React.startTransition(() => {
        setDraft(null)
        setOwnFilters(narrowed)
        onFiltersChange?.(narrowed)
      })
    }, 300)
  }

  // Leaving within the pause drops the change, or it would land in the next page's address.
  React.useLayoutEffect(
    () => () => {
      window.clearTimeout(pause.current)
      setDraft(null)
    },
    []
  )

  // A header sorts one way, then the other, and its third press returns to newest first. Phones
  // need that way back, because their date column hides. Data Table starts numbers high to low and
  // text from A to Z, so a request for that first direction on the sorted column is the third press.
  function changeSort(next: DataTableSort) {
    const sortValue = columns.find((column) => column.id === next.id)?.sortValue
    const first = shown.length && typeof sortValue?.(shown[0]!) === "number" ? "desc" : "asc"
    setSort(next.id === sort.id && next.direction === first ? NEWEST_FIRST : next)
  }

  // The clear buttons leave with the filters, so focus moves to the count of what matches. The
  // search box would open the keyboard on phones.
  function clearFilters() {
    changeFilters({})
    resultsRef.current?.focus()
  }

  // The file holds the rows that match, in the order the table shows them, with plain numbers.
  function exportCsv() {
    const sortValue = columns.find((column) => column.id === sort.id)?.sortValue
    const sign = sort.direction === "desc" ? -1 : 1
    const compare = (x: string | number, y: string | number) =>
      typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y))
    const rows = sortValue
      ? [...shown].sort((a, b) => sign * compare(sortValue(a), sortValue(b)))
      : shown
    const lines = [
      "Date,Description,Merchant,Category,Account,Amount,Currency,Status,Note",
      ...rows.map((t) =>
        [
          text(t.date),
          text(t.description),
          text(t.merchant),
          text(t.category),
          text(t.account),
          t.amount.toFixed(digits),
          text(currency),
          t.status === "pending" ? "Pending" : "Posted",
          text(t.note),
        ].join(",")
      ),
    ]
    download(`transactions${today ? `-${today}` : ""}.csv`, `${lines.join("\r\n")}\r\n`)
  }

  // The dialog follows the opened row. A receipt is read rather than filled in, so focus starts on
  // the dialog, which screen readers name by its title and amount, and Tab reaches the close button.
  // Next.js can hide a page with Activity, which cleans up effects but keeps the DOM, so the
  // cleanup closes the modal and the next page stays usable.
  React.useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!isOpen || !dialog) return
    if (!dialog.open) {
      dialog.showModal()
      dialog.focus()
    }
    return () => dialog.close()
  }, [isOpen])

  const rowsShown = () => Array.from(tableRef.current?.querySelectorAll<HTMLElement>("[data-transaction]") ?? [])

  function placeOf(id: string): Place {
    return { id, index: rowsShown().findIndex((row) => row.dataset.transaction === id) }
  }

  /** Focuses a row or, where that has gone, the one that took its place. */
  function focusRow({ id, index }: Place) {
    place.current = null
    const rows = rowsShown()
    const row = rows.find((each) => each.dataset.transaction === id) ?? rows[index] ?? rows.at(-1)
    const target = row?.closest("button") ?? headingRef.current
    target?.focus()
  }

  // A row can go away under the keyboard, such as when the app deletes it.
  React.useLayoutEffect(() => {
    if (place.current && document.activeElement === document.body) focusRow(place.current)
  })

  // Focus goes back to the row's button, also when a click elsewhere on the row opened it.
  function onDetailsClose() {
    const edited = editing.current
    editing.current = undefined
    setOpenedAt(null)
    if (!openedAt) return
    if (!edited) {
      focusRow(openedAt)
      return
    }
    // A dialog that Edit opens hands focus back to what had it, and by then the row may be deleted
    // or on another page. The heading stays, so it takes the focus and passes it on.
    headingRef.current?.focus({ preventScroll: true })
    place.current = openedAt
    onEdit?.(edited)
  }

  const empty = transactions.length ? (
    <div className="flex flex-col items-center gap-1">
      <p className="font-medium text-foreground">No transactions match</p>
      <p>Try another search, or clear the filters to see everything.</p>
      <button type="button" onClick={clearFilters} className={cn(pill, "mt-3 text-foreground")}>
        Clear filters
      </button>
    </div>
  ) : (
    <div className="flex flex-col items-center gap-1">
      <p className="font-medium text-foreground">No transactions yet</p>
      <p>They show up here as soon as your accounts sync.</p>
    </div>
  )

  return (
    <section
      data-slot="transactions-table"
      aria-labelledby={`${id}-title`}
      className={cn("@container flex min-w-0 flex-col gap-4 text-sm text-foreground", className)}
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1">
        <h2
          ref={headingRef}
          id={`${id}-title`}
          tabIndex={-1}
          onFocus={() => place.current && focusRow(place.current)}
          className={cn("justify-self-start rounded-md text-lg font-semibold tracking-tight", focusRing)}
        >
          {title}
        </h2>
        {transactions.length ? (
          <button type="button" onClick={exportCsv} disabled={!shown.length} className={pill}>
            <Icon d={ICONS.download} />
            Export CSV
            <span suppressHydrationWarning className="sr-only">
              , {count.format(shown.length)} {noun(shown.length)}
            </span>
          </button>
        ) : null}
        {description ? <p className="col-span-full text-muted-foreground">{description}</p> : null}
      </div>

      {transactions.length ? (
        <search aria-label="Filter transactions" className="flex flex-wrap items-center gap-2">
          <div className="relative w-full @xl:w-60">
            <Icon
              d={ICONS.search}
              className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              ref={searchRef}
              type="search"
              aria-label="Search transactions"
              placeholder="Search transactions"
              autoComplete="off"
              spellCheck={false}
              value={filters.query ?? ""}
              onChange={(event) => changeFilters({ ...filters, query: event.target.value })}
              // The browsers' own clear buttons differ, and Firefox has none, so the field brings its own.
              className="h-9 w-full rounded-full border bg-background ps-9.5 pe-9 text-base shadow-xs transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:text-sm pointer-coarse:h-11 [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  changeFilters({ ...filters, query: "" })
                  searchRef.current?.focus()
                }}
                className={cn(
                  touch,
                  "absolute end-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground pointer-coarse:after:-inset-2",
                  focusRing
                )}
              >
                <Icon d={ICONS.close} className="size-3.5" />
              </button>
            ) : null}
          </div>
          <SegmentedControl
            size="sm"
            aria-label="Date range"
            value={filters.range ?? "all"}
            onValueChange={(value) => changeFilters({ ...filters, range: value as TransactionRange })}
            options={RANGES.map((range) => ({
              value: range.value,
              label: (
                <>
                  <span aria-hidden>{range.short}</span>
                  <span className="sr-only">{range.label}</span>
                </>
              ),
            }))}
          />
          {/* On narrow screens the four filters fold behind one button. */}
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls={`${id}-filters`}
            onClick={() => setFiltersOpen((open) => !open)}
            className={cn(pill, "ms-auto @xl:hidden", filtersOpen && "bg-muted")}
          >
            <Icon d={ICONS.filters} />
            Filters
            {activeChoices ? (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs text-primary-foreground tabular-nums">
                {activeChoices}
                <span className="sr-only"> active</span>
              </span>
            ) : null}
          </button>
          <div
            id={`${id}-filters`}
            className={cn("grid w-full grid-cols-2 gap-2 @xl:contents", !filtersOpen && "@max-xl:hidden")}
          >
            {choices.map((choice) => (
              <FilterSelect
                key={choice.key}
                label={choice.label}
                all={choice.all}
                value={filters[choice.key] ?? ""}
                options={choice.options}
                onChange={(value) => changeFilters({ ...filters, [choice.key]: value })}
              />
            ))}
          </div>
        </search>
      ) : null}

      {transactions.length ? (
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p
            ref={resultsRef}
            tabIndex={-1}
            className={cn("-mx-1.5 flex flex-wrap items-center gap-x-2 rounded-md px-1.5 text-muted-foreground", focusRing)}
          >
            <span role="status" suppressHydrationWarning className="font-medium text-foreground">
              {summary}
            </span>
            {shown.length ? (
              <>
                <span aria-hidden>·</span>
                <span>
                  <NumberTicker
                    value={total.in}
                    format={currencyFormat}
                    locales={locale}
                    className="text-foreground"
                  />{" "}
                  in
                </span>
                <span aria-hidden>·</span>
                <span>
                  <NumberTicker
                    value={total.out}
                    format={currencyFormat}
                    locales={locale}
                    className="text-foreground"
                  />{" "}
                  out
                </span>
              </>
            ) : null}
          </p>
          {/* With no matches the empty table offers it instead. */}
          {filtering && shown.length ? (
            <button
              type="button"
              onClick={clearFilters}
              className={cn(
                touch,
                "-me-2 ms-auto inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 font-medium transition-colors hover:bg-muted pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5",
                focusRing
              )}
            >
              <Icon d={ICONS.close} className="size-3.5" />
              Clear filters
            </button>
          ) : null}
        </div>
      ) : null}

      <DataTable
        // A new set of filters starts again from the first page.
        key={JSON.stringify(filters)}
        ref={tableRef}
        caption={title}
        columns={columns}
        rows={shown}
        getRowId={(t) => t.id}
        sort={sort}
        onSortChange={changeSort}
        pageSize={pageSize}
        pinFirstColumn
        empty={empty}
        locale={locale}
        onRowClick={(t) => setOpenedAt(placeOf(t.id))}
        onFocus={(event) => {
          const row = event.target.closest("button")?.querySelector<HTMLElement>("[data-transaction]")
          if (row) place.current = placeOf(row.dataset.transaction!)
        }}
        onBlur={() => {
          place.current = null
        }}
        // Less between the columns where there is hardly room for all five.
        className="@max-[46rem]:[&_:is(td,th)]:px-3"
      />

      <dialog
        ref={dialogRef}
        tabIndex={-1}
        aria-labelledby={`${id}-receipt-title ${id}-receipt-amount`}
        onClose={onDetailsClose}
        // A press that starts on the receipt and ends outside, such as selecting text, is not a click outside.
        onPointerDown={(event) => {
          pressedBackdrop.current = event.target === event.currentTarget
        }}
        onClick={(event) => {
          // The second click of a double-click on a row lands outside the receipt it just opened.
          if (event.detail > 1) return
          if (pressedBackdrop.current && event.target === event.currentTarget) event.currentTarget.close()
        }}
        className={cn(
          "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-visible bg-transparent p-0 text-popover-foreground outline-none drop-shadow-xl",
          "backdrop:bg-black/40 backdrop:transition-opacity backdrop:duration-200 starting:open:backdrop:opacity-0",
          // Safari ignores translate-y's var() chain inside @starting-style, so the offset is a literal.
          "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] starting:open:opacity-0 motion-safe:starting:open:[translate:0_0.75rem]"
        )}
      >
        {opened ? (
          <div
            // A border, not a ring, because the mask cuts away anything drawn outside the paper, and
            // none along the torn edge.
            className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-t-2xl border border-b-0 bg-popover pb-8"
            style={{ mask: TORN_EDGE, WebkitMask: TORN_EDGE }}
          >
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialogRef.current?.close()}
              className={cn(
                touch,
                "absolute end-3 top-3 grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground pointer-coarse:after:-inset-1",
                focusRing
              )}
            >
              <Icon d={ICONS.close} />
            </button>

            <div className="flex flex-col items-center px-6 pt-8 pb-6 text-center">
              {mark ? (
                <span aria-hidden className="m-2 grid size-8 scale-150 place-content-center">
                  {mark(opened)}
                </span>
              ) : (
                <Initials name={opened.merchant ?? opened.description} className="size-12 text-sm" />
              )}
              <h2 id={`${id}-receipt-title`} className="mt-3 text-base font-semibold text-balance">
                {opened.description}
              </h2>
              {opened.merchant && opened.merchant !== opened.description ? (
                <p className="text-muted-foreground">{opened.merchant}</p>
              ) : null}
              <p
                id={`${id}-receipt-amount`}
                className={cn(
                  "mt-4 text-4xl font-medium tracking-[-0.035em] tabular-nums",
                  opened.amount > 0 && moneyIn
                )}
              >
                {formatAmount(opened.amount)}
              </p>
              {opened.status === "pending" ? (
                <>
                  <PendingBadge className="mt-3" />
                  <p className="mt-2 text-xs text-muted-foreground">The amount can change until it posts.</p>
                </>
              ) : (
                <span className="mt-3 inline-flex h-5 items-center gap-1 rounded-full bg-muted px-2 text-xs font-medium text-muted-foreground">
                  <Icon d={ICONS.check} className="size-3" />
                  Posted
                </span>
              )}
            </div>

            <div aria-hidden className="mx-6 border-t-2 border-dashed" />

            <dl className="flex flex-col gap-2.5 px-6 py-5">
              <Detail label="Date">{renderDate(opened, longDate)}</Detail>
              <Detail label="Category">{opened.category}</Detail>
              <Detail label="Account">{opened.account}</Detail>
              <Detail label="Reference">
                <span className="font-mono text-xs">{opened.id}</span>
              </Detail>
            </dl>

            {opened.note ? (
              <>
                <div aria-hidden className="mx-6 border-t-2 border-dashed" />
                <div className="px-6 pt-5">
                  <h3 className="text-xs font-medium text-muted-foreground">Note</h3>
                  <p className="mt-1 text-pretty">{opened.note}</p>
                </div>
              </>
            ) : null}

            {onEdit ? (
              <div className="px-6 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    editing.current = transactions.find((t) => t.id === opened.id)
                    dialogRef.current?.close()
                  }}
                  className={cn(pill, "w-full justify-center text-foreground pointer-coarse:h-11")}
                >
                  Edit
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </section>
  )
}
