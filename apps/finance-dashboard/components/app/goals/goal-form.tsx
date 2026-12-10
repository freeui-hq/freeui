"use client"

import * as React from "react"

import { AmountInput, Field } from "@/components/app/field"
import { Button } from "@/components/ui/button"
import { DialogClose } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"
import { toast } from "@/components/ui/toast-stack"
import { addMonths } from "@/lib/finance/dates"
import { goalOutlook } from "@/lib/finance/goals"
import { cents } from "@/lib/finance/money"
import { monthlyAsked, MONTHLY_SAVING } from "@/lib/finance/planning"
import { THIS_MONTH } from "@/lib/finance/spending"
import type { Goal } from "@/lib/finance/types"
import { currencySymbol, formatDate, formatMoney, parseAmount } from "@/lib/format"
import { addGoal, removeGoal, updateGoal, useStore } from "@/lib/store"

import { Outlook } from "./outlook"

/** The months a goal can be for: the next five years. */
const MONTHS = Array.from({ length: 60 }, (_, i) => addMonths(THIS_MONTH, i + 1))

type Errors = { name?: string; target?: string; monthly?: string }

/** Makes a goal, or changes the one it is given. */
export function GoalForm({ goal, onDone }: { goal?: Goal | undefined; onDone: () => void }) {
  const goals = useStore("goals")
  const [name, setName] = React.useState(goal?.name ?? "")
  const [target, setTarget] = React.useState(goal ? goal.target.toFixed(2) : "")
  const [by, setBy] = React.useState(goal?.by ?? "")
  const [monthly, setMonthly] = React.useState(goal ? goal.monthly.toFixed(2) : "")
  const [errors, setErrors] = React.useState<Errors>({})
  const form = React.useRef<HTMLFormElement>(null)

  const typed = {
    name: name.trim(),
    target: parseAmount(target) ?? 0,
    monthly: parseAmount(monthly) ?? 0,
    by: by || undefined,
  }
  /** The goal as it would be. */
  const preview: Goal = { id: "new", saved: 0, ...goal, ...typed }
  const { onTrack, needed } = goalOutlook(preview)

  const months = by && !MONTHS.includes(by) ? [by, ...MONTHS] : MONTHS
  const years = [...new Set(months.map((month) => month.slice(0, 4)))]
  const spare = cents(MONTHLY_SAVING - monthlyAsked(goals.filter((each) => each.id !== goal?.id)))

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const found: Errors = {}
    if (!typed.name) found.name = "Give it a name."
    if (!typed.target) found.target = "Enter an amount above zero."
    // Left empty, nothing is set aside.
    if (monthly.trim() && parseAmount(monthly) === null) found.monthly = "Enter an amount, such as 150."
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }

    onDone()
    if (goal) {
      const before = { name: goal.name, target: goal.target, monthly: goal.monthly, by: goal.by }
      updateGoal(goal.id, typed)
      toast(`Changed ${typed.name}`, {
        type: "success",
        action: { label: "Undo", onClick: () => updateGoal(goal.id, before) },
      })
      return
    }
    const added = addGoal({ ...typed, saved: 0 })
    toast(`${typed.name} is a goal now`, {
      type: "success",
      action: { label: "Undo", onClick: () => void removeGoal(added.id) },
    })
  }

  function remove() {
    if (!goal) return
    onDone()
    const undo = removeGoal(goal.id)
    toast(`Deleted ${goal.name}`, {
      description: goal.saved ? (
        <>
          The <span className="tabular-nums">{formatMoney(goal.saved)}</span> it held has no goal now.
        </>
      ) : undefined,
      action: { label: "Undo", onClick: undo },
    })
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Field label="Name" error={errors.name}>
        {(control) => (
          <Input
            {...control}
            name="name"
            autoComplete="off"
            placeholder="A week in the hills"
            className="h-9"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </Field>
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field label="How much you need" error={errors.target}>
          {(control) => (
            <AmountInput
              {...control}
              compact
              name="target"
              symbol={currencySymbol}
              value={target}
              onChange={(event) => setTarget(event.target.value)}
            />
          )}
        </Field>
        <Field label="By when">
          {(control) => (
            <NativeSelect
              {...control}
              className="w-full *:data-[slot=native-select]:h-9"
              value={by}
              onChange={(event) => setBy(event.target.value)}
            >
              <NativeSelectOption value="">No date</NativeSelectOption>
              {years.map((year) => (
                <NativeSelectOptGroup key={year} label={year}>
                  {months
                    .filter((month) => month.startsWith(year))
                    .map((month) => (
                      <NativeSelectOption key={month} value={month}>
                        {formatDate(month, "monthYear")}
                      </NativeSelectOption>
                    ))}
                </NativeSelectOptGroup>
              ))}
            </NativeSelect>
          )}
        </Field>
      </div>
      <Field
        label="Set aside each month"
        error={errors.monthly}
        hint={
          spare > 0 ? (
            <>
              <span className="tabular-nums">{formatMoney(spare)}</span> of each month&apos;s savings is left for it.
            </>
          ) : (
            "The other goals share all of each month's savings."
          )
        }
      >
        {(control) => (
          <AmountInput
            {...control}
            compact
            name="monthly"
            symbol={currencySymbol}
            value={monthly}
            onChange={(event) => setMonthly(event.target.value)}
          />
        )}
      </Field>

      <div tabIndex={-1} className="flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 outline-none">
        <div aria-live="polite" className="min-w-0 flex-1 basis-52">
          {typed.target ? (
            <Outlook goal={preview} />
          ) : (
            <p className="text-sm text-muted-foreground">Say how much you need, and see when you get there.</p>
          )}
        </div>
        {typed.target && by && !onTrack ? (
          <Button
            type="button"
            variant="outline"
            onClick={(event) => {
              // This button goes away once it is in time, so focus moves to what says so.
              event.currentTarget.parentElement?.focus()
              setMonthly(needed.toFixed(2))
            }}
          >
            Use that
          </Button>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-2 border-t pt-4">
        {goal ? (
          <Button type="button" variant="ghost" size="lg" className="me-auto text-destructive hover:text-destructive" onClick={remove}>
            Delete
          </Button>
        ) : null}
        <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
        <Button type="submit" size="lg">
          {goal ? "Save" : "Add goal"}
        </Button>
      </div>
    </form>
  )
}
