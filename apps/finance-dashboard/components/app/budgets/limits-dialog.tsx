"use client"

import * as React from "react"

import { CategoryMark } from "@/components/app/category-mark"
import { AmountInput, WhichAmount } from "@/components/app/field"
import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { SPENDING } from "@/lib/categories"
import { cents, sum } from "@/lib/finance/money"
import { monthlyPay, usualSpending } from "@/lib/finance/planning"
import { formatMoney, formatWhole, readAmounts } from "@/lib/format"
import { setLimits, useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { BudgetBar } from "./budget-bar"
import { limitFrom, typed } from "./limit-from"

function LimitsForm({ onDone }: { onDone: () => void }) {
  const state = useAppState()
  const id = React.useId()
  const { limits } = state
  const [texts, setTexts] = React.useState(() =>
    Object.fromEntries(SPENDING.map((category) => [category, typed(limits[category])]))
  )
  const [wrong, setWrong] = React.useState<string[]>([])
  const form = React.useRef<HTMLFormElement>(null)

  const amountOf = (category: string) => limitFrom(texts[category] ?? "")
  const total = sum(SPENDING.map((category) => amountOf(category) ?? 0))
  const pay = monthlyPay(state)
  const left = cents(pay - total)

  function change(category: string, text: string) {
    setTexts({ ...texts, [category]: text })
    setWrong(wrong.filter((each) => each !== category))
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = SPENDING.filter((category) => amountOf(category) === null)
    setWrong(found)
    if (found.length) {
      form.current?.querySelector<HTMLElement>(`[name="${found[0]}"]`)?.focus()
      return
    }

    onDone()
    const changed = SPENDING.filter((category) => amountOf(category) !== limits[category])
    if (!changed.length) return
    const undo = setLimits(Object.fromEntries(changed.map((category) => [category, amountOf(category) ?? undefined])))
    toast(changed.length === 1 ? `${changed[0]} has a new limit` : `${changed.length} categories have new limits`, {
      type: "success",
      action: { label: "Undo", onClick: undo },
    })
  }

  return (
    <form ref={form} onSubmit={submit} noValidate>
      <ul className="divide-y">
        {SPENDING.map((category, i) => {
          const usual = Math.round(usualSpending(state, category))
          const error = wrong.includes(category)
          return (
            <li key={category} tabIndex={-1} data-slot="field" className="flex items-center gap-3.5 py-2.5 outline-none">
              <CategoryMark category={category} />
              <div className="min-w-0 flex-1">
                <Label htmlFor={`${id}-${i}`}>{category}</Label>
                <div className="mt-0.5 flex min-h-6 items-center text-xs text-muted-foreground empty:hidden">
                  {error || usual > 0 ? (
                    <p id={`${id}-${i}-note`} className={cn(error && "font-medium text-destructive")}>
                      {!error ? (
                        <>
                          Averages <span className="tabular-nums">{formatWhole(usual)}</span>
                        </>
                      ) : readAmounts(texts[category] ?? "").length > 1 ? (
                        <WhichAmount text={texts[category] ?? ""} onChoose={(text) => change(category, text)} />
                      ) : (
                        "Enter an amount, or nothing."
                      )}
                    </p>
                  ) : null}
                  {!error && usual > 0 && amountOf(category) !== usual ? (
                    <Button
                      type="button"
                      size="xs"
                      variant="link"
                      // No taller on a touch screen, where a dialog's buttons are: it is part of a line.
                      className="min-h-0"
                      onClick={(event) => {
                        // This button goes away, so focus moves to its row. Not to the limit, which would
                        // bring up a phone's keyboard.
                        event.currentTarget.closest("li")?.focus()
                        change(category, typed(usual))
                      }}
                    >
                      Use it<span className="sr-only"> for {category}</span>
                    </Button>
                  ) : null}
                </div>
              </div>
              <div className="w-27 shrink-0">
                <AmountInput
                  compact
                  id={`${id}-${i}`}
                  name={category}
                  aria-describedby={error || usual > 0 ? `${id}-${i}-note` : undefined}
                  aria-invalid={error || undefined}
                  placeholder="None"
                  value={texts[category] ?? ""}
                  onChange={(event) => change(category, event.target.value)}
                />
              </div>
            </li>
          )
        })}
      </ul>

      {/* Stays in sight while the categories scroll under it. */}
      <div className="sticky -bottom-5 -mx-5 -mb-5 border-t bg-popover p-5">
        <div className="flex items-baseline justify-between gap-4">
          <p className="font-medium">All together</p>
          <p className="text-lg font-semibold tracking-tight tabular-nums">{formatMoney(total)}</p>
        </div>
        {pay > 0 ? (
          <>
            <BudgetBar spent={total} limit={pay} className="mt-2" />
            <p className={cn("mt-2 text-xs", left < 0 ? "font-medium text-warm" : "text-muted-foreground")}>
              <span className="tabular-nums">{formatMoney(Math.abs(left))}</span> {left < 0 ? "more" : "less"} than the{" "}
              <span className="tabular-nums">{formatMoney(pay)}</span> you are paid in a month
            </p>
          </>
        ) : null}
        <div className="mt-4 flex justify-end gap-2">
          <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
          <Button type="submit" size="lg">
            Save limits
          </Button>
        </div>
      </div>
    </form>
  )
}

/** Every category's limit at once, and what they come to against a month's pay. */
export function LimitsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const state = useAppState()
  const dialog = React.useRef<HTMLDivElement>(null)
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        ref={dialog}
        // Not the first limit, which would bring up a phone's keyboard over the rest.
        initialFocus={dialog}
        // The scroll padding keeps a limit that Tab comes to above the total.
        className="max-h-[calc(100dvh-2rem)] scroll-pb-52 gap-2 overflow-y-auto p-5 sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>{Object.keys(state.limits).length ? "Change limits" : "Set limits"}</DialogTitle>
          <DialogDescription>What each category may spend in a month. Leave one empty for no limit.</DialogDescription>
        </DialogHeader>
        <LimitsForm onDone={onClose} />
      </DialogContent>
    </Dialog>
  )
}
