"use client"

import * as React from "react"

import { AmountField } from "@/components/app/field"
import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { DialogClose } from "@/components/ui/dialog"
import { Slider } from "@/components/ui/slider"
import { LOCALE } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { accountsOf } from "@/lib/finance/balances"
import { goalOutlook, goalTotals } from "@/lib/finance/goals"
import { cents } from "@/lib/finance/money"
import { progressOf } from "@/lib/finance/planning"
import type { Goal } from "@/lib/finance/types"
import { formatMoney, formatPercent, moneyOptions, parseAmount, writeAmount } from "@/lib/format"
import { fillGoal, useAppState } from "@/lib/store"

import { Outlook } from "./outlook"
import { Porthole } from "./porthole"

const Money = ({ amount }: { amount: number }) => <span className="tabular-nums">{formatMoney(amount)}</span>

/**
 * Moves money into a goal from what has none, or back out of it. The porthole fills and empties as
 * the amount changes, before anything has moved.
 */
export function MoveForm({
  goal,
  adding,
  all = false,
  onDone,
}: {
  goal: Goal
  adding: boolean
  /** Adding begins with as much as there is. */
  all?: boolean | undefined
  onDone: () => void
}) {
  const state = useAppState()
  const id = React.useId()
  // As it was when this opened, so the figures hold still while it closes.
  const [unassigned] = React.useState(() => goalTotals(state).unassigned)
  const needs = goalOutlook(goal, state.today).left
  const most = adding ? Math.max(0, Math.min(unassigned, needs)) : goal.saved

  const [text, setText] = React.useState(all && adding && most ? writeAmount(most) : "")
  const [error, setError] = React.useState<React.ReactNode>()
  const input = React.useRef<HTMLInputElement>(null)

  const hasSavings = accountsOf(state, "savings").length > 0
  const label = adding ? "How much to add" : "How much to take back"
  const typed = parseAmount(text) ?? 0
  const amount = Math.min(typed, most)
  const after = { ...goal, saved: cents(goal.saved + (adding ? amount : -amount)) }

  function change(next: string) {
    setText(next)
    setError(undefined)
  }

  function problem() {
    if (typed === 0) return "Enter an amount above zero."
    if (typed <= most) return
    if (!adding) return <>It holds <Money amount={most} />.</>
    if (most === needs) return <>It only needs <Money amount={most} />.</>
    return <>Only <Money amount={most} /> of your savings has no goal.</>
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = problem()
    setError(found)
    if (found) return input.current?.focus()

    onDone()
    const undo = fillGoal(goal.id, adding ? amount : -amount)
    toast(adding ? `Added to ${goal.name}` : `Taken back from ${goal.name}`, {
      description: (
        <>
          It holds <Money amount={after.saved} /> now{progressOf(after) === 1 ? ", which is all of it" : ""}.
        </>
      ),
      type: "success",
      action: { label: "Undo", onClick: undo },
    })
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="flex items-center gap-5">
        <Porthole value={progressOf(after)} className="w-28 sm:w-36" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">{amount ? "It would hold" : "It holds"}</p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{formatMoney(after.saved)}</p>
          <p className="text-sm text-muted-foreground tabular-nums">
            of {formatMoney(goal.target)}, {formatPercent(progressOf(after))}
          </p>
          <Outlook goal={after} className="mt-2" />
        </div>
      </div>

      {most > 0 ? (
        <>
          <AmountField
            label={label}
            error={error}
            hint={
              adding ? (
                <>
                  <Money amount={unassigned} /> of your savings has no goal yet.
                </>
              ) : (
                "It stays in savings, with no goal."
              )
            }
            ref={input}
            value={text}
            onChange={change}
          />
          <div>
            <span id={id} className="sr-only">
              {label}
            </span>
            <Slider
              aria-labelledby={id}
              value={[amount]}
              max={most}
              largeStep={Math.max(10, Math.round(most / 10))}
              format={moneyOptions}
              locale={LOCALE}
              onValueChange={(value) => {
                const [next = 0] = [value].flat()
                change(next ? writeAmount(next) : "")
              }}
              // The thumb's ring looks for focus on the thumb, and it is on the input inside it.
              className="[&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-thumb]:has(:focus-visible)]:ring-3 [&_[data-slot=slider-track]]:h-1.5"
            />
            <p aria-hidden className="mt-2 flex justify-between text-xs text-muted-foreground tabular-nums">
              <span>{formatMoney(0)}</span>
              <span>{formatMoney(most)}</span>
            </p>
          </div>
          <div className="flex justify-end gap-2 border-t pt-4">
            <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
            <Button type="submit" size="lg">
              <span>
                {adding ? "Add" : "Take back"} {amount > 0 && amount === typed ? <Money amount={amount} /> : "money"}
              </span>
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-xl border p-3.5 text-sm">
          <p className="min-w-0 flex-1 basis-52 text-muted-foreground">
            {!adding
              ? "It holds nothing to take back yet."
              : needs === 0
                ? "It is full. Change the goal to save for more."
                : hasSavings
                  ? "All of your savings has a goal already. Put more into savings, or take some back from another goal."
                  : "A goal is filled from your savings, and there is no savings account yet."}
          </p>
          {adding && needs > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onDone()
                openDialog(
                  hasSavings
                    ? { kind: "transfer", to: accountsOf(state, "savings")[0]?.id }
                    : { kind: "account", account: "savings" }
                )
              }}
            >
              {hasSavings ? "Move money" : "Add an account"}
            </Button>
          ) : null}
        </div>
      )}
    </form>
  )
}
