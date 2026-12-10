"use client"

import * as React from "react"

import { Amount } from "@/components/app/amount"
import { AmountInput, Field } from "@/components/app/field"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast-stack"
import { CATEGORIES } from "@/lib/categories"
import { closeDialog } from "@/lib/dialogs"
import { accountName, accountsOf } from "@/lib/finance/balances"
import type { Transaction } from "@/lib/finance/types"
import { currencySymbol, formatMoney, parseAmount } from "@/lib/format"
import { addTransactions, removeTransactions, updateTransaction, useAppState } from "@/lib/store"

type Errors = { amount?: string; description?: string; date?: string }

/** Adds a transaction, or changes the one it is given. */
export function TransactionForm({ transaction, account }: { transaction?: Transaction | undefined; account?: string | undefined }) {
  const state = useAppState()
  const [direction, setDirection] = React.useState(transaction && transaction.amount > 0 ? "in" : "out")
  const [amount, setAmount] = React.useState(transaction ? Math.abs(transaction.amount).toFixed(2) : "")
  const [description, setDescription] = React.useState(transaction?.description ?? "")
  const [category, setCategory] = React.useState(transaction?.category ?? "Groceries")
  // Investments move with the market, so nothing is bought from the brokerage account by hand.
  const spendable = accountsOf(state, "checking", "savings", "credit")
  // Most of what people buy goes on a card.
  const usual = accountsOf(state, "credit")[0] ?? spendable[0]
  const [from, setFrom] = React.useState(transaction?.account ?? account ?? usual?.id ?? "")
  const [date, setDate] = React.useState(transaction?.date ?? state.today)
  const [note, setNote] = React.useState(transaction?.note ?? "")
  const [errors, setErrors] = React.useState<Errors>({})
  const form = React.useRef<HTMLFormElement>(null)

  // Transfers are made with Move money, which writes both sides, so only one that is already a
  // transfer can stay one.
  const categories = CATEGORIES.filter((each) => each !== "Transfers" || transaction?.category === "Transfers")

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = parseAmount(amount)
    const found: Errors = {}
    if (!value) found.amount = "Enter an amount above zero, such as 12.50."
    if (!description.trim()) found.description = "Say what it was for."
    if (!date || date > state.today) found.date = "Choose today or a day before."
    else if (date < state.since) found.date = "That is before your first transaction."
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first || !value) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }

    const draft = {
      date,
      description: description.trim(),
      category,
      account: from,
      amount: direction === "in" ? value : -value,
      note: note.trim(),
    }
    closeDialog()
    if (transaction) {
      const undo = updateTransaction(transaction.id, draft)
      toast("Transaction saved", { type: "success", action: { label: "Undo", onClick: undo } })
      return
    }
    const undo = addTransactions([{ ...draft, status: "posted" }])
    toast(`Added ${draft.description}`, {
      description: (
        <>
          <Amount>{formatMoney(value)}</Amount> {direction === "in" ? "into" : "from"} {accountName(state, from).toLowerCase()}.
        </>
      ),
      type: "success",
      action: { label: "Undo", onClick: undo },
    })
  }

  function remove() {
    if (!transaction) return
    closeDialog()
    const undo = removeTransactions([transaction.id])
    toast(`Deleted ${transaction.description}`, { action: { label: "Undo", onClick: undo } })
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{transaction ? "Edit transaction" : "Add a transaction"}</DialogTitle>
      </DialogHeader>

      <SegmentedControl
        aria-label="Which way the money goes"
        size="sm"
        className="self-start"
        options={[
          { value: "out", label: "Money out" },
          { value: "in", label: "Money in" },
        ]}
        value={direction}
        onValueChange={(next) => {
          setDirection(next)
          if (!transaction) setCategory(next === "in" ? "Income" : "Groceries")
        }}
      />

      <Field label="Amount" error={errors.amount}>
        {(control) => (
          <AmountInput
            {...control}
            name="amount"
            symbol={currencySymbol}
            data-start={transaction ? undefined : ""}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        )}
      </Field>

      <Field label="Description" error={errors.description}>
        {(control) => (
          <Input
            {...control}
            name="description"
            autoComplete="off"
            placeholder="Lantern Coffee"
            className="h-9"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        )}
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Category">
          {(control) => (
            <NativeSelect {...control} className="w-full" value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((each) => (
                <NativeSelectOption key={each}>{each}</NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field label="Account">
          {(control) => (
            <NativeSelect {...control} className="w-full" value={from} onChange={(event) => setFrom(event.target.value)}>
              {spendable.map((each) => (
                <NativeSelectOption key={each.id} value={each.id}>
                  {each.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
      </div>

      <Field label="Date" error={errors.date}>
        {(control) => (
          <Input
            {...control}
            name="date"
            type="date"
            min={state.since}
            max={state.today}
            className="h-9"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        )}
      </Field>

      <Field label="Note">
        {(control) => (
          <Textarea {...control} rows={2} value={note} onChange={(event) => setNote(event.target.value)} />
        )}
      </Field>

      <div className="flex items-center justify-end gap-2 border-t pt-4">
        {transaction ? (
          <Button type="button" variant="ghost" size="lg" className="me-auto text-destructive hover:text-destructive" onClick={remove}>
            Delete
          </Button>
        ) : null}
        <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
        <Button type="submit" size="lg">
          {transaction ? "Save" : "Add transaction"}
        </Button>
      </div>
    </form>
  )
}
