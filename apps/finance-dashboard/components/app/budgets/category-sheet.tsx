"use client"

import * as React from "react"

import { CategoryMark } from "@/components/app/category-mark"
import { AmountInput, Field } from "@/components/app/field"
import { ViewAll } from "@/components/app/view-all"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { toast } from "@/components/ui/toast-stack"
import type { Spending } from "@/lib/categories"
import { openDialog, useOpenDialog } from "@/lib/dialogs"
import { usualSpending } from "@/lib/finance/planning"
import { inMonth, spentIn } from "@/lib/finance/spending"
import { currencySymbol, formatDate, formatMoney, formatSigned, formatWhole } from "@/lib/format"
import { transactionsPath } from "@/lib/paths"
import { setLimits, useAppState, useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

import { BudgetBar } from "./budget-bar"
import { limitFrom } from "./limit-from"
import { MonthBars } from "./month-bars"
import { Remaining } from "./remaining"

function LimitForm({ category, limit, onDone }: { category: Spending; limit: number | undefined; onDone: () => void }) {
  const state = useAppState()
  const [text, setText] = React.useState(limit === undefined ? "" : String(limit))
  const [error, setError] = React.useState<string>()
  const input = React.useRef<HTMLInputElement>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = limitFrom(text)
    if (value === null) {
      setError("Enter an amount, such as 250, or nothing for no limit.")
      input.current?.focus()
      return
    }
    onDone()
    if (value === limit) return
    const undo = setLimits({ [category]: value })
    toast(`${category} has ${value === undefined ? "no limit now" : "a new limit"}`, {
      description: value === undefined ? undefined : (
        <>
          <span className="tabular-nums">{formatMoney(value)}</span> a month.
        </>
      ),
      type: "success",
      action: { label: "Undo", onClick: undo },
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <Field
        label="Monthly limit"
        error={error}
        hint={
          <>
            It averaged <span className="tabular-nums">{formatWhole(usualSpending(state, category))}</span> over the last
            three months.
          </>
        }
      >
        {(control) => (
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <AmountInput
              {...control}
              ref={input}
              compact
              symbol={currencySymbol}
              placeholder="None"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setError(undefined)
              }}
            />
            <Button type="submit" size="lg" variant="outline">
              Save
            </Button>
          </div>
        )}
      </Field>
    </form>
  )
}

function Detail({ category, month, onClose }: { category: Spending; month: string; onClose: () => void }) {
  const transactions = useStore("transactions")
  const limit = useStore("limits")[category]
  const spent = spentIn(transactions, month, category)
  const items = inMonth(transactions, month).filter((t) => t.category === category)
  const name = formatDate(month, "month")

  return (
    <>
      <SheetHeader className="flex-row items-center gap-3.5 p-5 pe-14">
        <CategoryMark category={category} />
        <div>
          <SheetTitle>{category}</SheetTitle>
          <SheetDescription>{formatDate(month, "monthYear")}</SheetDescription>
        </div>
      </SheetHeader>
      <div className="flex flex-col gap-8 px-5 pb-6">
        <div>
          <p className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-semibold tracking-tight">{formatMoney(spent)}</span>
              {limit === undefined ? null : <span className="text-muted-foreground">of {formatMoney(limit)}</span>}
            </span>
            <Remaining spent={spent} limit={limit} />
          </p>
          <BudgetBar spent={spent} limit={limit} className="mt-3 h-2.5" />
        </div>
        <MonthBars category={category} month={month} limit={limit} />
        <LimitForm category={category} limit={limit} onDone={onClose} />
        <section>
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-medium">{name}&apos;s transactions</h3>
            {items.length ? <ViewAll href={transactionsPath({ category, month })} what={`${name}'s ${category.toLowerCase()}`} /> : null}
          </div>
          {items.length ? (
            <ul className="-mx-2.5 mt-1.5">
              {items.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => openDialog({ kind: "transaction", transaction: t })}
                    className="flex w-full items-baseline gap-3 rounded-lg px-2.5 py-2 text-start transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <span className="w-12 shrink-0 text-xs text-muted-foreground">{formatDate(t.date)}</span>
                    <span className="min-w-0 flex-1 truncate">{t.description}</span>
                    <span className={cn("shrink-0 tabular-nums", t.amount > 0 && "font-medium text-positive")}>
                      {t.amount > 0 ? formatSigned(t.amount) : formatMoney(t.amount)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-muted-foreground">
              Nothing on {category.toLowerCase()} in {name}.
            </p>
          )}
        </section>
      </div>
    </>
  )
}

/** One category in a month: what it spent and on what, the months before it, and its limit to change. */
export function CategorySheet({ category, month, onClose }: { category: Spending | null; month: string; onClose: () => void }) {
  const sheet = React.useRef<HTMLDivElement>(null)
  // It steps aside while one of its transactions is open, and comes back after.
  const aside = useOpenDialog() !== null
  // What was open last stays drawn while it closes.
  const [shown, setShown] = React.useState(category)
  if (category && category !== shown) setShown(category)

  return (
    <Sheet open={category !== null && !aside} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        ref={sheet}
        // Not the limit, which would bring up a phone's keyboard over what there is to read.
        initialFocus={sheet}
        className="gap-0 overflow-y-auto overscroll-contain outline-none data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        {shown ? <Detail key={shown} category={shown} month={month} onClose={onClose} /> : null}
      </SheetContent>
    </Sheet>
  )
}
