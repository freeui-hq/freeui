"use client"

import Link from "next/link"

import { CategoryMark } from "@/components/app/category-mark"
import { Panel } from "@/components/app/panel"
import { ViewAll } from "@/components/app/view-all"
import { AreaChart } from "@/components/ui/area-chart"
import { Button } from "@/components/ui/button"
import type { Answer, Figure, Row } from "@/lib/assistant/types"
import { CURRENCY, LOCALE } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { formatDate, formatWhole } from "@/lib/format"
import { cn } from "@/lib/utils"

/** What an answer shows under its words: a small table or chart, and the way to the page it is from. */
export function AnswerFigure({ answer: { figure, link } }: { answer: Answer }) {
  if (!figure) {
    if (!link) return null
    return (
      <div className={cn("flex", "href" in link && "-ms-2.5")}>
        <Way to={link} />
      </div>
    )
  }
  return (
    <Panel title={figure.title} actions={link ? <Way to={link} /> : null} className="mt-2 gap-4">
      {figure.kind === "months" ? (
        <Months months={figure.months} />
      ) : figure.kind === "line" ? (
        <AreaChart
          series={[{ id: "value", label: figure.title, points: figure.points }]}
          variant="line"
          minRange={figure.minRange}
          label={figure.title}
          height={180}
          currency={CURRENCY}
          locale={LOCALE}
        />
      ) : figure.heads ? (
        <Table heads={figure.heads} rows={figure.rows} />
      ) : (
        <List rows={figure.rows} />
      )}
    </Panel>
  )
}

function Way({ to }: { to: NonNullable<Answer["link"]> }) {
  return "href" in to ? (
    <ViewAll href={to.href} label={to.label} what="" />
  ) : (
    <Button variant="outline" size="lg" onClick={() => openDialog(to.dialog)}>
      {to.label}
    </Button>
  )
}

/** Rows with a figure at the end, and a bar under those that have one. A transaction opens, and a category or a shop leads to its own. */
function List({ rows }: { rows: Row[] }) {
  return (
    <ul className="-mx-2 -mb-2 flex flex-col">
      {rows.map((row, i) => {
        const { transaction, href } = row
        const look = cn("flex items-center gap-3 py-2", row.total ? "mx-2 mt-1 border-t pt-3" : "px-2")
        const press = cn(
          look,
          "w-full rounded-xl text-start transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        )
        return (
          <li key={i}>
            {transaction ? (
              <button type="button" onClick={() => openDialog({ kind: "transaction", transaction })} className={press}>
                <ListRow {...row} />
              </button>
            ) : href ? (
              <Link href={href} className={press}>
                <ListRow {...row} />
              </Link>
            ) : (
              <div className={look}>
                <ListRow {...row} />
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function ListRow({ label, note, values, bar, alert, total, category }: Row) {
  return (
    <>
      {category ? <CategoryMark category={category} className="size-8" /> : null}
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3 text-sm">
          <span className={cn("min-w-0 truncate", total ? "font-semibold" : "font-medium")}>{label}</span>
          <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
            {values.slice(0, -1).map((value) => (
              <span key={value} className="text-xs text-muted-foreground">
                {value}
              </span>
            ))}
            <span className={cn(total && "font-semibold", alert && "text-destructive")}>{values.at(-1)}</span>
          </span>
        </span>
        {note ? (
          <span className={cn("block truncate text-xs", alert ? "text-destructive" : "text-muted-foreground")}>
            {note}
          </span>
        ) : null}
        {bar !== undefined ? (
          <span aria-hidden className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
            <span
              className={cn("block h-full rounded-full", alert ? "bg-destructive" : "bg-chart-1")}
              style={{ width: `${bar * 100}%` }}
            />
          </span>
        ) : null}
      </span>
    </>
  )
}

function Table({ heads, rows }: { heads: string[]; rows: Row[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-xs text-muted-foreground">
          <td />
          {heads.map((head) => (
            <th key={head} scope="col" className="pb-2 ps-3 text-end font-normal">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ label, values }) => (
          <tr key={label} className="border-t">
            <th scope="row" className="py-2 text-start font-medium">
              {label}
            </th>
            {values.map((value, i) => (
              <td
                key={heads[i]}
                className={cn(
                  "py-2 ps-3 text-end whitespace-nowrap tabular-nums",
                  i < values.length - 1 && "text-muted-foreground"
                )}
              >
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** A bar a month, with the months the question was about in full colour. */
function Months({ months }: Pick<Extract<Figure, { kind: "months" }>, "months">) {
  const most = Math.max(1, ...months.map(({ value }) => value))
  const isMarked = months.some(({ marked }) => marked)
  // With more than six there is no room for every figure, so only the marked ones show theirs.
  const isRoomy = months.length <= 6
  return (
    <ol className="flex h-40 gap-1.5 text-center text-xs sm:gap-2.5">
      {months.map(({ month, value, marked }) => {
        const height = `${Math.max(0, value / most) * 100}%`
        const label = formatDate(month, "shortMonth")
        return (
          <li key={month} className="flex min-w-0 flex-1 flex-col">
            <span className="relative mt-5 flex-1">
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-0 bottom-0 min-h-0.5 rounded-md",
                  marked || !isMarked ? "bg-chart-1" : "bg-chart-1/25"
                )}
                style={{ height }}
              />
              <span
                className={cn(
                  "absolute inset-x-0 pb-1 tabular-nums",
                  marked ? "font-medium" : "text-muted-foreground",
                  !isRoomy && !marked && "sr-only"
                )}
                style={{ bottom: height }}
              >
                {formatWhole(value)}
              </span>
            </span>
            <span
              aria-label={formatDate(month, "monthYear")}
              className={cn("pt-1.5", marked ? "font-medium" : "text-muted-foreground")}
            >
              {isRoomy ? label : <span className="max-sm:hidden">{label}</span>}
              {isRoomy ? null : <span className="sm:hidden">{label.charAt(0)}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
