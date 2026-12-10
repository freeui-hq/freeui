import Link from "next/link"

import { cn } from "@/lib/utils"
import { BudgetProgress } from "@/registry/freeui/blocks/budget-progress"
import { CashFlowChart } from "@/registry/freeui/blocks/cash-flow-chart"
import { SpendingBreakdown } from "@/registry/freeui/blocks/spending-breakdown"
import { StatCards } from "@/registry/freeui/blocks/stat-cards"
import { UpcomingBills } from "@/registry/freeui/blocks/upcoming-bills"
import { Watchlist } from "@/registry/freeui/blocks/watchlist"
import {
  bills,
  budgets,
  cashFlow,
  period,
  spending,
  stats,
  today,
  transactions,
  user,
  watchlist,
} from "@/registry/freeui/templates/finance-dashboard/data"

export const metadata = { title: "Overview · Halcyon" }

const utc = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" })
const longDate = utc({ weekday: "long", month: "long", day: "numeric" })
const shortDate = utc({ month: "short", day: "numeric" })
const signed = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" })

/** The first letters of the first two capitalised words, so "Transfer to savings" is "T". */
function initials(name: string) {
  const words = name.match(/[\p{L}\p{N}]+/gu) ?? []
  const capitals = words.filter((word) => /^\p{Lu}/u.test(word))
  return (capitals.length ? capitals : words)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
}

function Pending({ className }: { className?: string }) {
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

/** The link at the end of a card's header to the page that holds all of it. */
function ViewAll({ href, what }: { href: string; what: string }) {
  return (
    // Pages such as Transactions carry every row, so they load when chosen rather than on sight.
    <Link
      href={href}
      prefetch={false}
      className="-my-1 -me-2 inline-flex h-8 items-center gap-1 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      View all<span className="sr-only"> {what}</span>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
        <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  )
}

/** The latest transactions as a compact table, with the way to all of them. */
function RecentTransactions() {
  const recent = transactions.slice(0, 8)
  return (
    <section
      aria-labelledby="recent-transactions"
      className="@container flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-xs"
    >
      <div className="flex items-center justify-between gap-4 px-5 pt-5 pb-4">
        <h2 id="recent-transactions" className="text-sm font-medium">
          Recent transactions
        </h2>
        <ViewAll href="/dashboard/transactions" what="transactions" />
      </div>
      <table className="w-full border-t text-sm">
        <caption className="sr-only">The latest {recent.length} transactions, newest first</caption>
        <thead className="text-xs text-muted-foreground">
          <tr className="[&>th]:h-9 [&>th]:border-b [&>th]:px-5 [&>th]:font-medium">
            <th scope="col" className="text-start">
              Description
            </th>
            <th scope="col" className="text-start @max-lg:hidden">
              Date
            </th>
            <th scope="col" className="text-start @max-lg:hidden">
              Category
            </th>
            <th scope="col" className="text-end">
              Amount
            </th>
          </tr>
        </thead>
        <tbody className="[&>tr:last-child>*]:border-b-0">
          {recent.map((t) => (
            <tr key={t.id} className="[&>*]:border-b [&>*]:px-5 [&>*]:py-3">
              {/* No width of its own, so the description truncates instead of widening the card. */}
              <th scope="row" className="w-full max-w-0 text-start font-normal">
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground"
                  >
                    {initials(t.merchant ?? t.description)}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{t.description}</span>
                    {/* Date and category move under the description in a narrow card, where their columns hide. */}
                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground @lg:hidden">
                      <time dateTime={t.date} suppressHydrationWarning>
                        {shortDate.format(Date.parse(t.date))}
                      </time>
                      <span aria-hidden>·</span>
                      <span className="truncate">{t.category}</span>
                      {t.status === "pending" ? <Pending /> : null}
                    </span>
                  </span>
                </span>
              </th>
              <td className="whitespace-nowrap text-muted-foreground @max-lg:hidden">
                <time dateTime={t.date} suppressHydrationWarning>
                  {shortDate.format(Date.parse(t.date))}
                </time>
              </td>
              <td className="whitespace-nowrap @max-lg:hidden">{t.category}</td>
              <td className="text-end whitespace-nowrap tabular-nums">
                <span className="inline-flex items-center gap-2">
                  {t.status === "pending" ? <Pending className="@max-lg:hidden" /> : null}
                  <span
                    suppressHydrationWarning
                    className={
                      t.amount > 0 ? "font-medium text-[color-mix(in_oklab,var(--primary)_70%,var(--foreground))]" : undefined
                    }
                  >
                    {/* A true minus sign lines up with the plus. */}
                    {signed.format(t.amount).replace("-", "−")}
                  </span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

/**
 * The overview: the month at a glance, where the money came from and went, the latest
 * transactions, bills coming up, budgets and the watchlist.
 */
export default function OverviewPage() {
  return (
    <div className="@container flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {user.name.split(" ")[0]}</h1>
        <p suppressHydrationWarning className="mt-1 text-sm text-muted-foreground">
          Balances as of {longDate.format(Date.parse(today))}. Spending and budgets are for {period.label}.
        </p>
      </header>

      <StatCards stats={stats} aria-label="At a glance" />

      {/* A wide column beside a 24rem one, which keeps each category's figures on one line. */}
      <div className="grid gap-4 @5xl:grid-cols-[minmax(0,1fr)_24rem]">
        <CashFlowChart months={cashFlow} description="Every account, by month" />
        <SpendingBreakdown categories={spending} period={period.label} />
        <RecentTransactions />
        <UpcomingBills bills={bills} today={today} />
        <BudgetProgress
          budgets={budgets}
          period={period.label}
          actions={<ViewAll href="/dashboard/budgets" what="budgets" />}
        />
        <Watchlist
          items={watchlist.map((item) => ({ ...item, href: "/dashboard/investments" }))}
          description="Prices at today's close"
        />
      </div>
    </div>
  )
}
