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
import { accountName, accounts, balanceOn, owedOn } from "@/lib/finance/balances"
import { currencySymbol, formatMoney, parseAmount } from "@/lib/format"
import { transfer, useStore } from "@/lib/store"

const CASH = accounts.filter((account) => account.kind === "checking" || account.kind === "savings")
const CARD = accounts.find((account) => account.kind === "credit")!

/** Moves money between checking and savings, or pays the card. */
export function TransferForm(initial: { from?: string | undefined; to?: string | undefined; amount?: number | undefined }) {
  const transactions = useStore("transactions")
  const [from, setFrom] = React.useState(initial.from ?? (initial.to === "checking" ? "savings" : "checking"))
  const [to, setTo] = React.useState(initial.to ?? (from === "savings" ? "checking" : "savings"))
  const [amount, setAmount] = React.useState(initial.amount ? initial.amount.toFixed(2) : "")
  const [note, setNote] = React.useState("")
  const [error, setError] = React.useState<React.ReactNode>()
  const input = React.useRef<HTMLInputElement>(null)

  const balance = balanceOn(transactions, from)
  const owed = owedOn(transactions)
  const value = parseAmount(amount)
  const destinations = [...CASH, CARD].filter((account) => account.id !== from)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = !value ? (
      "Enter an amount above zero."
    ) : value > balance ? (
      <>
        There is <Amount>{formatMoney(balance)}</Amount> in {accountName(from).toLowerCase()}.
      </>
    ) : to === CARD.id && value > owed ? (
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
        description: `From ${accountName(from).toLowerCase()} to ${accountName(to).toLowerCase()}.`,
        type: "success",
        action: { label: "Undo", onClick: undo },
      }
    )
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Move money</DialogTitle>
        <DialogDescription>Between your own accounts. It arrives right away.</DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="From" hint={<span className="tabular-nums">{formatMoney(balance)} available</span>}>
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
              {CASH.map((account) => (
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
              {to === CARD.id ? `${formatMoney(owed)} owed` : `${formatMoney(balanceOn(transactions, to))} now`}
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
      {to === CARD.id && owed > 0 ? (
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
        <Button type="submit" size="lg">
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
