"use client"

import * as React from "react"

import { Amount } from "@/components/app/amount"
import { AmountInput, Field } from "@/components/app/field"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { toast } from "@/components/ui/toast-stack"
import { closeDialog } from "@/lib/dialogs"
import { accountName, accountsOf, balanceOn, inCreditOn, owedOn } from "@/lib/finance/balances"
import { takenFromGoals } from "@/lib/finance/goals"
import { currencySymbol, formatMoney, parseAmount } from "@/lib/format"
import { transfer, useAppState } from "@/lib/store"

/** Moves money between checking and savings, or pays the card. */
export function TransferForm(initial: { from?: string | undefined; to?: string | undefined; amount?: number | undefined }) {
  const state = useAppState()
  const cash = accountsOf(state, "checking", "savings")
  const cards = accountsOf(state, "credit")
  const [from, setFrom] = React.useState(initial.from ?? cash.find(({ id }) => id !== initial.to)?.id ?? "")
  const [to, setTo] = React.useState(initial.to ?? [...cash, ...cards].find(({ id }) => id !== from)?.id ?? "")
  const [amount, setAmount] = React.useState(initial.amount ? initial.amount.toFixed(2) : "")
  const [note, setNote] = React.useState("")
  const [error, setError] = React.useState<React.ReactNode>()
  const input = React.useRef<HTMLInputElement>(null)

  const card = cards.find(({ id }) => id === to)
  const balance = balanceOn(state, from)
  const owed = card ? owedOn(state, state.today, [card]) : 0
  const credit = card ? inCreditOn(state, state.today, [card]) : 0
  const value = parseAmount(amount)
  const fromGoals = takenFromGoals(state, from, to, value ?? 0)
  const destinations = [...cash, ...cards].filter((account) => account.id !== from)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = !value ? (
      "Enter an amount above zero."
    ) : value > balance ? (
      <>
        There is {balance > 0 ? <Amount>{formatMoney(balance)}</Amount> : "nothing"} in{" "}
        {accountName(state, from).toLowerCase()}.
      </>
    ) : card && owed === 0 ? (
      "The card owes nothing."
    ) : card && value > owed ? (
      <>
        The card owes <Amount>{formatMoney(owed)}</Amount>.
      </>
    ) : undefined
    setError(problem)
    if (problem || !value) return input.current?.focus()

    const undo = transfer({ from, to, amount: value, note: note.trim() })
    closeDialog()
    toast(
      <>
        Moved <Amount>{formatMoney(value)}</Amount>
      </>,
      {
        description: `From ${accountName(state, from).toLowerCase()} to ${accountName(state, to).toLowerCase()}.`,
        type: "success",
        action: { label: "Undo", onClick: undo },
      }
    )
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Move money</DialogTitle>
        <DialogDescription>
          {destinations.length
            ? "Between your own accounts. It arrives right away."
            : "It takes two accounts to move money between."}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="From"
          hint={
            <span className="tabular-nums">
              {balance < 0 ? `${formatMoney(-balance)} overdrawn` : `${formatMoney(balance)} available`}
            </span>
          }
        >
          {(control) => (
            <NativeSelect
              {...control}
              className="w-full"
              value={from}
              onChange={(event) => {
                const next = event.target.value
                // Moving an account to itself swaps the two instead.
                if (next === to) setTo(from)
                setFrom(next)
                setError(undefined)
              }}
            >
              {cash.map((account) => (
                <NativeSelectOption key={account.id} value={account.id}>
                  {account.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
        <Field
          label="To"
          hint={
            <span className="tabular-nums">
              {!card
                ? `${formatMoney(balanceOn(state, to))} now`
                : credit > 0
                  ? `${formatMoney(credit)} in credit`
                  : `${formatMoney(owed)} owed`}
            </span>
          }
        >
          {(control) => (
            <NativeSelect
              {...control}
              className="w-full"
              value={to}
              onChange={(event) => {
                setTo(event.target.value)
                setError(undefined)
              }}
            >
              {destinations.map((account) => (
                <NativeSelectOption key={account.id} value={account.id}>
                  {account.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
      </div>

      <Field label="Amount" error={error}>
        {(control) => (
          <AmountInput
            {...control}
            ref={input}
            symbol={currencySymbol}
            data-start=""
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              setError(undefined)
            }}
          />
        )}
      </Field>
      {/* There before it has anything to say, so that it is heard as well as seen. */}
      <div role="status" className="-mt-5 text-xs font-medium text-warm">
        {fromGoals > 0 ? (
          <p className="mt-2">
            <Amount>{formatMoney(fromGoals)}</Amount> of that is set aside for your goals.
          </p>
        ) : null}
      </div>
      {owed > 0 ? (
        <Button type="button" variant="secondary" className="-mt-2 self-start" onClick={() => setAmount(owed.toFixed(2))}>
          Pay it all, <Amount>{formatMoney(owed)}</Amount>
        </Button>
      ) : null}

      <Field label="Note">
        {(control) => (
          <Input {...control} autoComplete="off" className="h-9" value={note} onChange={(event) => setNote(event.target.value)} />
        )}
      </Field>

      <div className="flex justify-end gap-2 border-t pt-4">
        <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
        <Button type="submit" size="lg" disabled={!destinations.length}>
          {value ? (
            <>
              Move <Amount>{formatMoney(value)}</Amount>
            </>
          ) : (
            "Move money"
          )}
        </Button>
      </div>
    </form>
  )
}
