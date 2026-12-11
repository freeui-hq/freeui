"use client"

import * as React from "react"
import { CreditCard, Landmark, PiggyBank, TrendingUp, type LucideIcon } from "lucide-react"

import { KINDS } from "@/components/app/accounts/groups"
import { AmountField, Field } from "@/components/app/field"
import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { closeDialog, openDialog, type OpenDialog } from "@/lib/dialogs"
import { balanceOn, openingFor } from "@/lib/finance/balances"
import { cents } from "@/lib/finance/money"
import type { Account } from "@/lib/finance/types"
import { parseAmount, readAmounts, writeAmount } from "@/lib/format"
import { addAccount, updateAccount, useAppState } from "@/lib/store"

import { RemoveAccount } from "./remove-account"

type Kind = Account["kind"]

/** What to ask of each kind of account, and what one might be called. */
const ASKS: Record<Kind, { icon: LucideIcon; amount: string; example: string }> = {
  checking: { icon: Landmark, amount: "What is in it now", example: "Everyday checking" },
  savings: { icon: PiggyBank, amount: "What is in it now", example: "Rainy day savings" },
  credit: { icon: CreditCard, amount: "What you owe on it now", example: "Blue card" },
  brokerage: { icon: TrendingUp, amount: "What it is worth now", example: "Retirement" },
}

type Errors = { name?: string; amount?: string; limit?: string; rate?: string }

/** Nothing typed is undefined, and what is not an amount is null. */
const typed = (text: string) => (text.trim() ? parseAmount(text) : undefined)

/** The same, where a minus is an account that is overdrawn, or a card that is in credit. */
function typedBalance(text: string) {
  const [, minus, rest = ""] = /^\s*([-−]?)(.*)$/.exec(text) ?? []
  const amount = typed(rest)
  return amount && minus ? -amount : amount
}

/** The same, for a percentage, which is never so much that "4.125" could be four thousand. */
const typedPercent = (text: string) => (text.trim() ? (readAmounts(text).sort((a, b) => a - b)[0] ?? null) : undefined)

/** Adds an account, or changes or removes the one it is given. */
export function AccountForm({
  account: given = "checking",
  next,
}: {
  account?: Account | Kind | undefined
  next?: OpenDialog | undefined
}) {
  const state = useAppState()
  const [account, first] = typeof given === "string" ? [undefined, given] : [given, given.kind]
  const [kind, setKind] = React.useState(first)
  const [name, setName] = React.useState(account?.name ?? "")
  // A card's balance is what it owes, below zero.
  const sign = kind === "credit" ? -1 : 1
  const [before] = React.useState(() => (account ? cents(sign * balanceOn(state, account.id)) : 0))
  const [amount, setAmount] = React.useState(account ? writeAmount(before) : "")
  const [limit, setLimit] = React.useState(account?.limit ? writeAmount(account.limit) : "")
  const [rate, setRate] = React.useState(account?.rate ? String(cents(account.rate * 100)) : "")
  const [errors, setErrors] = React.useState<Errors>({})
  const [removing, setRemoving] = React.useState(false)
  const form = React.useRef<HTMLFormElement>(null)

  // What investments are worth is worked out from them.
  const isWorkedOut = state.holdings.some((holding) => holding.account === account?.id)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const balance = typedBalance(amount) ?? (amount.trim() ? null : 0)
    const most = kind === "credit" ? typed(limit) : undefined
    const percent = kind === "savings" ? typedPercent(rate) : undefined

    const found: Errors = {}
    const isTaken = state.accounts.some((each) => each.id !== account?.id && each.name.toLowerCase() === name.trim().toLowerCase())
    if (!name.trim()) found.name = "Give it a name."
    else if (isTaken) found.name = "You have an account with that name."
    if (balance === null) found.amount = `Enter an amount, such as ${writeAmount(1200)}.`
    if (most === null) found.limit = `Enter an amount, such as ${writeAmount(5000)}.`
    if (percent === null) found.rate = "Enter a percentage, such as 4.2."
    setErrors(found)
    const wrong = Object.keys(found)[0]
    if (wrong || balance === null) {
      form.current?.querySelector<HTMLElement>(`[name="${wrong}"]`)?.focus()
      return
    }

    const fields = { name: name.trim(), limit: most ?? undefined, rate: percent ? percent / 100 : undefined }
    const opening = openingFor(state, account?.id ?? "", sign * balance)
    if (account) {
      closeDialog()
      const undo = updateAccount(account.id, balance === before ? fields : { ...fields, ...opening })
      toast(`Changed ${fields.name}`, { type: "success", action: { label: "Undo", onClick: undo } })
      return
    }
    const undo = addAccount({ kind, ...fields, ...opening })
    toast(`Added ${fields.name}`, {
      description: kind === "checking" || kind === "credit" ? "Its card is on the Cards page." : undefined,
      type: "success",
      action: { label: "Undo", onClick: undo },
    })
    if (!next) return closeDialog()
    // What had the focus goes, and the dialog stays.
    form.current?.closest<HTMLElement>("[role=dialog]")?.focus()
    openDialog(next)
  }

  if (account && removing) return <RemoveAccount account={account} onKeep={() => setRemoving(false)} />
  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{account ? "Change account" : "Add an account"}</DialogTitle>
      </DialogHeader>

      {account ? null : (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm leading-none font-medium">Kind</legend>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(ASKS) as Kind[]).map((each) => {
              const Icon = ASKS[each].icon
              return (
                <label
                  key={each}
                  className="relative flex h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-3 transition-colors hover:bg-muted/60 has-checked:border-primary has-checked:bg-primary/5 has-checked:font-medium has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
                >
                  <input
                    type="radio"
                    name="kind"
                    value={each}
                    checked={kind === each}
                    onChange={() => setKind(each)}
                    className="sr-only"
                  />
                  <Icon aria-hidden strokeWidth={1.75} className="size-4 shrink-0 text-muted-foreground" />
                  {KINDS[each]}
                </label>
              )
            })}
          </div>
        </fieldset>
      )}

      <Field label="Name" error={errors.name}>
        {(control) => (
          <Input
            {...control}
            name="name"
            autoComplete="off"
            placeholder={ASKS[kind].example}
            className="h-9"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </Field>

      {isWorkedOut ? null : (
        <AmountField
          label={ASKS[kind].amount}
          name="amount"
          error={errors.amount}
          hint={kind === "brokerage" ? undefined : "Older transactions that you add will not change it."}
          value={amount}
          onChange={(text) => {
            setAmount(text)
            setErrors({ ...errors, amount: undefined })
          }}
        />
      )}

      {kind === "credit" ? (
        <AmountField
          label="Credit limit"
          name="limit"
          compact
          placeholder="None"
          error={errors.limit}
          value={limit}
          onChange={(text) => {
            setLimit(text)
            setErrors({ ...errors, limit: undefined })
          }}
        />
      ) : null}
      {kind === "savings" ? (
        <Field label="Interest a year" error={errors.rate}>
          {(control) => (
            <div className="relative">
              <Input
                {...control}
                name="rate"
                inputMode="decimal"
                autoComplete="off"
                placeholder="None"
                className="h-9 pe-8 tabular-nums"
                value={rate}
                onChange={(event) => setRate(event.target.value)}
              />
              <span aria-hidden className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-muted-foreground">
                %
              </span>
            </div>
          )}
        </Field>
      ) : null}

      <div className="flex items-center justify-end gap-2 border-t pt-4">
        {account ? (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="me-auto text-destructive hover:text-destructive"
            onClick={() => setRemoving(true)}
          >
            Remove
          </Button>
        ) : null}
        <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
        <Button type="submit" size="lg">
          {account ? "Save" : "Add account"}
        </Button>
      </div>
    </form>
  )
}
