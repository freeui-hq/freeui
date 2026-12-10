"use client"

import * as React from "react"

import { AmountField, Field } from "@/components/app/field"
import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { DialogClose } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"
import { addMonths } from "@/lib/finance/dates"
import { goalOutlook } from "@/lib/finance/goals"
import { cents } from "@/lib/finance/money"
import { monthlyAsked, monthlySaving } from "@/lib/finance/planning"
import { thisMonth } from "@/lib/finance/spending"
import type { Goal } from "@/lib/finance/types"
import { formatDate, formatMoney, parseAmount, writeAmount } from "@/lib/format"
import { addGoal, removeGoal, updateGoal, useAppState } from "@/lib/store"

import { Outlook } from "./outlook"

type Errors = { name?: string; target?: string; monthly?: string }

/** Makes a goal, or changes the one it is given. */
export function GoalForm({ goal, onDone }: { goal?: Goal | undefined; onDone: () => void }) {
  const state = useAppState()
  const [name, setName] = React.useState(goal?.name ?? "")
  const [note, setNote] = React.useState(goal?.note ?? "")
  const [target, setTarget] = React.useState(goal ? writeAmount(goal.target) : "")
  const [by, setBy] = React.useState(goal?.by ?? "")
  const [monthly, setMonthly] = React.useState(goal ? writeAmount(goal.monthly) : "")
  const [errors, setErrors] = React.useState<Errors>({})
  const form = React.useRef<HTMLFormElement>(null)

  const typed = {
    name: name.trim(),
    note: note.trim() || undefined,
    target: parseAmount(target) ?? 0,
    monthly: parseAmount(monthly) ?? 0,
    by: by || undefined,
  }
  /** The goal as it would be. */
  const preview: Goal = { id: "new", saved: 0, ...goal, ...typed }
  const { onTrack, needed } = goalOutlook(preview, state.today)

  // The next five years.
  const ahead = Array.from({ length: 60 }, (_, i) => addMonths(thisMonth(state), i + 1))
  const months = by && !ahead.includes(by) ? [by, ...ahead] : ahead
  const years = [...new Set(months.map((month) => month.slice(0, 4)))]
  const saving = monthlySaving(state)
  const spare = cents(saving - monthlyAsked(state.goals.filter((each) => each.id !== goal?.id)))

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
      const undo = updateGoal(goal.id, typed)
      toast(`Changed ${typed.name}`, { type: "success", action: { label: "Undo", onClick: undo } })
      return
    }
    const undo = addGoal({ ...typed, saved: 0 })
    toast(`${typed.name} is a goal now`, { type: "success", action: { label: "Undo", onClick: undo } })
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
      <Field label="Note">
        {(control) => (
          <Input
            {...control}
            name="note"
            autoComplete="off"
            placeholder="A cabin, with a stove"
            className="h-9"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        )}
      </Field>
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <AmountField
          label="How much you need"
          name="target"
          compact
          error={errors.target}
          value={target}
          onChange={(text) => {
            setTarget(text)
            setErrors({ ...errors, target: undefined })
          }}
        />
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
      <AmountField
        label="Set aside each month"
        name="monthly"
        compact
        error={errors.monthly}
        hint={
          spare > 0 ? (
            <>
              <span className="tabular-nums">{formatMoney(spare)}</span> of each month&apos;s savings is left for it.
            </>
          ) : saving > 0 ? (
            "The other goals share all of each month's savings."
          ) : undefined
        }
        value={monthly}
        onChange={(text) => {
          setMonthly(text)
          setErrors({ ...errors, monthly: undefined })
        }}
      />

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
              setMonthly(writeAmount(needed))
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
