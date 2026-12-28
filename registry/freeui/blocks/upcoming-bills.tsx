import * as React from "react"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"

export type Bill = {
  id: string
  /** Who is paid, such as "Orbit Mobile". */
  name: string
  /** What is due. Either sign works, so -45 and 45 both mean 45 due. */
  amount: number
  /** The due date, ISO: "2026-12-11". */
  due: string
  /** "paid" once it is paid; "scheduled" when a payment is set up for it. */
  status?: "paid" | "scheduled"
  /** Where the row leads, such as the bill's page. Without it the row is plain. */
  href?: string
}

export interface UpcomingBillsProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  bills: Bill[]
  /** The day the wording counts from, ISO. Defaults to the first of the month of the earliest unpaid bill, never the clock. */
  today?: string
  /** Heading of the card, which also names the section. */
  title?: string
  /** Line under the heading. */
  description?: React.ReactNode
  /** Controls at the end of the header, such as a link to every bill. */
  actions?: React.ReactNode
  /** What marks a bill that a payment is set up for. */
  scheduledLabel?: string
  /** Writes the cents when no amount has any: "$950.00" rather than "$950". */
  cents?: boolean
  /** ISO 4217 currency of every amount. */
  currency?: string
  /** Locale of every number and date. */
  locale?: string
  /** Called with a row's href when it is clicked without a modifier key, or chosen with Enter. Pass router.push from a client component to stay on the client. Without it, rows load the page. */
  onNavigate?: (href: string) => void
}

type Standing = "overdue" | "today" | "tomorrow" | "later" | "paid"

const DAY = 86_400_000
/** The total at the top counts unpaid bills due within this many days, and every overdue one. */
const WINDOW = 30

// Mixed toward the foreground, so small text keeps 4.5:1 on the card and on its tint in light and dark themes.
const WARNING = "text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]"

// How each standing reads: its words counted from today, the date tile, the line under the name and its icon.
const STANDINGS: Record<Standing, { words: (days: number) => string; tile: string; line: string; icon?: "warning" | "check" }> = {
  overdue: {
    words: (days) => `${-days} ${days === -1 ? "day" : "days"} overdue`,
    tile: `bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] ${WARNING}`,
    line: `font-medium ${WARNING}`,
    icon: "warning",
  },
  today: { words: () => "Due today", tile: "bg-accent text-accent-foreground", line: "font-medium text-foreground" },
  tomorrow: { words: () => "Due tomorrow", tile: "bg-accent text-accent-foreground", line: "font-medium text-foreground" },
  later: { words: (days) => `Due in ${days} days`, tile: "bg-muted text-foreground", line: "text-muted-foreground" },
  paid: { words: () => "Paid", tile: "bg-muted text-muted-foreground", line: "text-muted-foreground", icon: "check" },
}

/** Days since 1970-01-01 of the date an ISO string starts with, read as written. */
function dayOf(iso: string | undefined) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "")
  return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / DAY : Number.NaN
}

function standingOf(bill: Bill, days: number): Standing {
  if (bill.status === "paid") return "paid"
  if (days < 0) return "overdue"
  if (days === 0) return "today"
  return days === 1 ? "tomorrow" : "later"
}

function Icon({ name }: { name: "warning" | "check" }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 shrink-0">
      {name === "warning" ? (
        <>
          <path d="M8 2.25 14.5 13.5h-13Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
          <path d="M8 6.5v3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
          <circle cx="8" cy="11.6" r="0.85" fill="currentColor" />
        </>
      ) : (
        <>
          <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth={1.5} />
          <path d="m5.5 8.25 1.75 1.75 3.25-3.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}

/**
 * Bills in due-date order, each with a date tile, its amount and how it stands, counted in days
 * from today: due today, due in 3 days, 3 days overdue, or paid. Overdue bills read as a warning in
 * words, with an icon and the destructive colour. The total at the top is what is due in the next 30
 * days, overdue bills included.
 */
export function UpcomingBills({
  bills,
  today,
  title = "Upcoming bills",
  description,
  actions,
  scheduledLabel = "Scheduled",
  cents = false,
  currency = "USD",
  locale = "en-US",
  onNavigate,
  className,
  ...props
}: UpcomingBillsProps) {
  const headingId = React.useId()

  // A plain click on a row goes through onNavigate. Modifier and middle clicks, and clicks a handler
  // further out already took, keep the browser's way. Without onNavigate the rows carry no handler,
  // so the card still renders in Server Components.
  const follow: React.MouseEventHandler<HTMLAnchorElement> | undefined = onNavigate
    ? (event) => {
        if (event.defaultPrevented || event.button !== 0) return
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        onNavigate(event.currentTarget.getAttribute("href") ?? "")
      }
    : undefined

  const unpaid = bills.filter((bill) => bill.status !== "paid").map((bill) => dayOf(bill.due)).filter(Number.isFinite)
  const earliest = new Date(Math.min(...unpaid) * DAY)
  const reference = Number.isFinite(dayOf(today))
    ? dayOf(today)
    : unpaid.length
      ? Date.UTC(earliest.getUTCFullYear(), earliest.getUTCMonth(), 1) / DAY
      : Number.NaN

  const rows = bills
    .map((bill) => {
      const due = dayOf(bill.due)
      const days = due - reference
      return { ...bill, amount: Math.abs(bill.amount), due, days, standing: standingOf(bill, days) }
    })
    // Bills without a readable date go last.
    .sort((a, b) => (Number.isFinite(a.due) ? a.due : Infinity) - (Number.isFinite(b.due) ? b.due : Infinity))
  const owing = rows.filter((row) => row.standing !== "paid" && row.days <= WINDOW)
  const total = owing.reduce((sum, row) => sum + row.amount, 0)
  const overdue = owing.filter((row) => row.standing === "overdue").reduce((sum, row) => sum + row.amount, 0)

  const whole = !cents && rows.every((row) => Number.isInteger(row.amount))
  const money: Intl.NumberFormatOptions = {
    style: "currency",
    currency,
    ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
  }
  const format = new Intl.NumberFormat(locale, money).format
  // Each part of a date is its own Intl call, so no engine joins them its own way.
  const date = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
  const month = date({ month: "short" })
  const dayOfMonth = date({ day: "numeric" })
  const spoken = date({ month: "long", day: "numeric" })
  const spokenWithYear = date({ month: "long", day: "numeric", year: "numeric" })
  const year = (day: number) => new Date(day * DAY).getUTCFullYear()
  const iso = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)

  return (
    <section
      data-slot="upcoming-bills"
      aria-labelledby={headingId}
      className={cn("@container overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30", className)}
      {...props}
    >
      <div className="px-5 pt-5 pb-4">
        {/* The date and the actions wrap under the heading only when they do not fit beside it. The
            heading's line is 2rem tall either way, so that cards beside each other line up. */}
        <div className="flex flex-wrap justify-between gap-x-4">
          <div className="min-w-0 flex-auto">
            <h2 id={headingId} className="py-1.5 text-sm font-medium">
              {title}
            </h2>
            {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
          </div>
          {Number.isFinite(reference) || actions ? (
            <div className="ms-auto flex flex-wrap gap-x-4 self-start">
              {Number.isFinite(reference) ? (
                <p className="py-1.5 text-sm text-muted-foreground">
                  As of{" "}
                  <time dateTime={iso(reference)} suppressHydrationWarning>
                    {date({ month: "short", day: "numeric" }).format(reference * DAY)}
                  </time>
                </p>
              ) : null}
              {actions ? <div className="flex min-h-8 shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
            </div>
          ) : null}
        </div>
        <dl className="mt-4">
          <dt className="text-xs text-muted-foreground">Due in the next {WINDOW} days</dt>
          <dd className="mt-1 text-3xl font-medium tracking-[-0.035em]">
            <NumberTicker value={total} format={money} locales={locale} />
          </dd>
          <dd className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
            <span>{owing.length ? `${owing.length} ${owing.length === 1 ? "bill" : "bills"}` : "Nothing due"}</span>
            {/* Spaces between the parts keep them apart in what screen readers hear; flex drops them from the layout. */}
            {overdue > 0 ? (
              <>
                {" "}
                <span aria-hidden>·</span>{" "}
                <span suppressHydrationWarning className={cn("inline-flex items-center gap-1 font-medium tabular-nums", WARNING)}>
                  <Icon name="warning" />
                  {format(overdue)} overdue
                </span>
              </>
            ) : null}
          </dd>
        </dl>
      </div>

      {rows.length ? (
        <ol role="list" className="divide-y border-t">
          {rows.map((row) => {
            const look = STANDINGS[row.standing]
            const dated = Number.isFinite(row.due)
            const body = (
              <>
                <span
                  aria-hidden
                  className={cn("flex w-11 shrink-0 flex-col items-center rounded-lg py-1.5 leading-none", look.tile)}
                >
                  <span suppressHydrationWarning className="text-[10px] font-medium tracking-wide uppercase max-sm:text-[11px]">
                    {dated ? month.format(row.due * DAY) : ""}
                  </span>
                  <span suppressHydrationWarning className="mt-1 text-base font-semibold">
                    {dated ? dayOfMonth.format(row.due * DAY) : ""}
                  </span>
                </span>{" "}
                <span className="min-w-0">
                  <span className={cn("block truncate text-sm font-medium", row.standing === "paid" && "text-muted-foreground")}>
                    {row.name}
                  </span>{" "}
                  <span className={cn("mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs", look.line)}>
                    {look.icon ? <Icon name={look.icon} /> : null}
                    {Number.isFinite(row.days) || row.standing === "paid" ? look.words(row.days) : null}
                    {row.status === "scheduled" ? (
                      <>
                        {" "}
                        <span className="rounded-full bg-muted px-1.5 py-px text-[11px] font-normal text-muted-foreground">
                          {scheduledLabel}
                        </span>
                      </>
                    ) : null}
                  </span>
                </span>{" "}
                <span
                  suppressHydrationWarning
                  className={cn("text-sm font-medium tabular-nums", row.standing === "paid" && "text-muted-foreground")}
                >
                  {format(row.amount)}
                </span>
                {/* Last, and without punctuation: engines put a space around this hidden box in a link's name. */}
                {dated ? (
                  <>
                    {" "}
                    <span className="sr-only">
                      due{" "}
                      <time dateTime={iso(row.due)} suppressHydrationWarning>
                        {(year(row.due) === year(reference) ? spoken : spokenWithYear).format(row.due * DAY)}
                      </time>
                    </span>
                  </>
                ) : null}
              </>
            )
            const layout = "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 px-5 py-3"
            return (
              <li key={row.id} data-slot="upcoming-bill" data-standing={row.standing}>
                {row.href ? (
                  <a
                    href={row.href}
                    onClick={follow}
                    className={cn(
                      layout,
                      "transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
                    )}
                  >
                    {body}
                  </a>
                ) : (
                  <div className={layout}>{body}</div>
                )}
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="border-t px-5 py-8 text-center text-sm text-muted-foreground">No bills to show.</p>
      )}
    </section>
  )
}
