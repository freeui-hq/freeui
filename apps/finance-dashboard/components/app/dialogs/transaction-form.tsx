"use client"

import * as React from "react"

import { Amount } from "@/components/app/amount"
import { AmountField, Field } from "@/components/app/field"
import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { Textarea } from "@/components/ui/textarea"
import { CATEGORIES, type Category } from "@/lib/categories"
import { closeDialog } from "@/lib/dialogs"
import { accountName, accountOf, accountsOf } from "@/lib/finance/balances"
import { likelyCategory } from "@/lib/finance/import"
import { billsPaidBy, payableBy } from "@/lib/finance/payments"
import { furthestBack } from "@/lib/finance/since"
import { isSpending } from "@/lib/finance/spending"
import type { Transaction } from "@/lib/finance/types"
import { formatDate, formatMoney, parseAmount, writeAmount } from "@/lib/format"
import { addTransactions, removeTransactions, updateTransaction, useAppState } from "@/lib/store"

type Errors = { amount?: string; description?: string; category?: string; date?: string }

/** Adds a transaction, or changes the one it is given. */
export function TransactionForm({ transaction, account }: { transaction?: Transaction | undefined; account?: string | undefined }) {
  const state = useAppState()
  const [direction, setDirection] = React.useState(transaction && transaction.amount > 0 ? "in" : "out")
  const [amount, setAmount] = React.useState(transaction ? writeAmount(Math.abs(transaction.amount)) : "")
  const [description, setDescription] = React.useState(transaction?.description ?? "")
  const [picked, setPicked] = React.useState(transaction?.category)
  // The transaction in the other account, when this one is a transfer.
  const other = state.transactions.find(({ id }) => id === transaction?.otherSide)
  const otherAccount = other && accountName(state, other.account)
  // Investments move with the market, so nothing new is written down in their account by hand.
  const places = state.accounts.filter(
    ({ id, kind }) => id !== other?.account && (kind !== "brokerage" || id === transaction?.account)
  )
  // Most of what people buy goes on a card.
  const usual = accountsOf(state, "credit")[0] ?? places[0]
  const [from, setFrom] = React.useState(transaction?.account ?? account ?? usual?.id ?? "")
  const [date, setDate] = React.useState(transaction?.date ?? state.today)
  const [note, setNote] = React.useState(transaction?.note ?? "")
  const [settles, setSettles] = React.useState(transaction?.settles ?? "")
  const [errors, setErrors] = React.useState<Errors>({})
  const form = React.useRef<HTMLFormElement>(null)

  const signed = (value: number) => (direction === "in" ? value : -value)

  // Transfers are made with Move money, which writes both sides. So only one that is already a
  // transfer can stay one, and one with another side has to. Nothing that goes out is income.
  const choices = CATEGORIES.filter((each) => {
    if (each === "Transfers") return transaction?.category === "Transfers"
    return !other && (each !== "Income" || direction === "in")
  })
  // Until someone picks one, it is what the description says it is or, when that says nothing, what
  // was bought last, since people often add a few of a kind.
  const said = likelyCategory(state.transactions)(description)
  const last = direction === "in" ? "Income" : state.transactions.find(isSpending)?.category
  const category = [picked, said, last].find((each) => each && choices.includes(each))
  const isEarlier = date !== "" && date < (accountOf(state, from)?.since ?? state.since)
  // One that is new pays the bill it is called after. Any other, someone can say.
  const payable = transaction ? payableBy(state, transaction) : []
  const [bill] = transaction
    ? []
    : billsPaidBy(state, [
        { date: date || state.today, description, category, account: from, amount: signed(parseAmount(amount) ?? 0), status: "posted" },
      ])

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = parseAmount(amount)
    const found: Errors = {}
    if (!value) found.amount = `Enter an amount above zero, such as ${writeAmount(12.5)}.`
    if (!description.trim()) found.description = "Say what it was for."
    if (!category) found.category = "Say what it counts as."
    if (!date || date > state.today) found.date = "Choose today or a day before."
    else if (date < furthestBack(state)) found.date = "Choose a day in the last ten years."
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first || !value || !category) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }

    const draft = {
      date,
      description: description.trim(),
      category,
      account: from,
      amount: signed(value),
      note: note.trim(),
    }
    closeDialog()
    if (transaction) {
      // It was deleted in another tab while this one had it open.
      if (!state.transactions.some(({ id }) => id === transaction.id)) {
        toast("That transaction is gone", { type: "error", description: "It was deleted, so there was nothing to save." })
        return
      }
      const undo = updateTransaction(transaction.id, { ...draft, settles: settles || undefined })
      toast("Transaction saved", { type: "success", action: { label: "Undo", onClick: undo } })
      return
    }
    const undo = addTransactions([{ ...draft, status: "posted" }])
    toast(`Added ${draft.description}`, {
      description: (
        <>
          <Amount>{formatMoney(value)}</Amount> {direction === "in" ? "into" : "from"} {accountName(state, from)}.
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
    toast(`Deleted ${transaction.description}`, {
      description: otherAccount && `Here and in ${otherAccount}.`,
      action: { label: "Undo", onClick: undo },
    })
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{transaction ? "Edit transaction" : "Add a transaction"}</DialogTitle>
        {otherAccount ? (
          <DialogDescription>
            The other side of this transfer is in {otherAccount}. Its date and amount change with this one, and
            deleting one deletes both.
          </DialogDescription>
        ) : null}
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
        onValueChange={setDirection}
      />

      <AmountField
        label="Amount"
        name="amount"
        error={errors.amount}
        data-start={transaction ? undefined : ""}
        value={amount}
        onChange={(text) => {
          setAmount(text)
          setErrors({ ...errors, amount: undefined })
        }}
      />

      <Field
        label="Description"
        error={errors.description}
        hint={bill && `This pays ${bill.recurring.name}, due on ${formatDate(bill.due)}.`}
      >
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

      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field label="Category" error={category ? undefined : errors.category}>
          {(control) => (
            <NativeSelect
              {...control}
              name="category"
              className="w-full"
              value={category ?? ""}
              onChange={(event) => setPicked(event.target.value as Category)}
            >
              {category ? null : <NativeSelectOption value="">Choose a category</NativeSelectOption>}
              {choices.map((each) => (
                <NativeSelectOption key={each}>{each}</NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field label="Account">
          {(control) => (
            <NativeSelect {...control} className="w-full" value={from} onChange={(event) => setFrom(event.target.value)}>
              {places.map((each) => (
                <NativeSelectOption key={each.id} value={each.id}>
                  {each.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
      </div>

      <Field
        label="Date"
        error={errors.date}
        hint={isEarlier ? "From before you added the account, so its balance stays as it is." : undefined}
      >
        {(control) => (
          <Input
            {...control}
            name="date"
            type="date"
            min={furthestBack(state)}
            max={state.today}
            className="h-9"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        )}
      </Field>

      {payable.length ? (
        <Field label={transaction && transaction.amount > 0 ? "Pay it is" : "Bill it pays"}>
          {(control) => (
            <NativeSelect {...control} className="w-full" value={settles} onChange={(event) => setSettles(event.target.value)}>
              <NativeSelectOption value="">None</NativeSelectOption>
              {payable.map(({ id, recurring, due }) => (
                <NativeSelectOption key={id} value={id}>
                  {recurring.name}, due on {formatDate(due)}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
      ) : null}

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
