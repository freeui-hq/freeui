"use client"

import * as React from "react"

import { AmountField, Field } from "@/components/app/field"
import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { Switch } from "@/components/ui/switch"
import { SPENDING, type Category, type Spending } from "@/lib/categories"
import { closeDialog } from "@/lib/dialogs"
import { accountOf, accountsOf } from "@/lib/finance/balances"
import { nextDue, nextUnpaid } from "@/lib/finance/bills"
import { transferNames } from "@/lib/finance/payments"
import type { Account, Recurring } from "@/lib/finance/types"
import { formatDate, parseAmount, writeAmount } from "@/lib/format"
import { addRecurring, stopRecurring, updateRecurring, useAppState } from "@/lib/store"

type Kind = Recurring["kind"]

/** What to ask about each kind. */
const ASKS: Record<Kind, { label: string; title: string; example: string; account: string; category: Category }> = {
  bill: { label: "Bill", title: "Add a bill", example: "Rent", account: "Paid from", category: "Bills" },
  subscription: {
    label: "Subscription",
    title: "Add a subscription",
    example: "Music",
    account: "Paid from",
    category: "Subscriptions",
  },
  income: { label: "Pay", title: "Add your pay", example: "Salary", account: "Paid into", category: "Income" },
  transfer: { label: "Transfer", title: "Add a transfer", example: "", account: "From", category: "Transfers" },
}

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)

type Errors = { name?: string; amount?: string }

/** Adds something that comes every month, or changes or stops the one it is given. */
export function BillForm({ bill }: { bill: Recurring | Kind }) {
  const state = useAppState()
  const id = React.useId()
  const [item, first] = typeof bill === "string" ? [undefined, bill] : [bill, bill.kind]
  const [wanted, setWanted] = React.useState(first)
  const [name, setName] = React.useState(item?.name ?? "")
  const [amount, setAmount] = React.useState(item?.amount ? writeAmount(item.amount) : "")
  const [picked, setPicked] = React.useState<Category | undefined>(item?.category)
  const [from, setFrom] = React.useState(item?.account ?? "")
  const [into, setInto] = React.useState(item?.kind === "transfer" ? item.to : "")
  const [day, setDay] = React.useState(item?.day ?? 1)
  const [autopay, setAutopay] = React.useState(item?.autopay ?? false)
  const [errors, setErrors] = React.useState<Errors>({})
  const form = React.useRef<HTMLFormElement>(null)

  const cash = accountsOf(state, "checking", "savings")
  const cards = accountsOf(state, "credit")
  const invested = accountsOf(state, "brokerage")
  // Nobody is paid on a card, and it takes two accounts to move money between.
  const kinds = (Object.keys(ASKS) as Kind[]).filter((each) =>
    each === "income" ? cash.length > 0 : each !== "transfer" || (cash.length > 0 && state.accounts.length > 1)
  )
  const kind = kinds.includes(wanted) ? wanted : "bill"
  const isCost = kind === "bill" || kind === "subscription"
  const isTransfer = kind === "transfer"
  const asks = ASKS[kind]

  /** The account that was chosen, as long as it is one of those there are to choose from. */
  const chosen = (accounts: Account[], id: string) => (accounts.find((each) => each.id === id) ?? accounts[0])?.id ?? ""
  // What comes out of investments is only what already does.
  const sources = isCost ? [...cash, ...cards] : [...cash, ...invested.filter(({ id }) => id === item?.account)]
  const account = chosen(sources, from)
  const destinations = [...cash, ...cards, ...invested].filter((each) => each.id !== account)
  const to = chosen(destinations, into)
  // A card is paid all it owes, whatever that comes to.
  const isPayment = isTransfer && accountOf(state, to)?.kind === "credit"
  const category = isCost ? ((picked as Spending | undefined) ?? asks.category) : asks.category

  // Once its day is changed, it may be late, or not be due until another month.
  const saved = { ...state, recurring: state.recurring.map((each) => (each.id === item?.id ? { ...each, day } : each)) }
  const due = (item && nextUnpaid(saved, item.id)) ?? nextDue(state, { kind, day })

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = isPayment ? 0 : parseAmount(amount)
    const found: Errors = {}
    if (!isTransfer && !name.trim()) found.name = "Give it a name."
    if (!isPayment && !value) found.amount = `Enter an amount above zero, such as ${writeAmount(45)}.`
    setErrors(found)
    const wrong = Object.keys(found)[0]
    if (wrong || value === null) {
      form.current?.querySelector<HTMLElement>(`[name="${wrong}"]`)?.focus()
      return
    }

    const called = !isTransfer
      ? name.trim()
      : item && item.kind === "transfer" && item.to === to
        ? item.name
        : transferNames(state, account, to)[0]
    const fields = { name: called, category, account, day, amount: value, autopay: kind === "income" || autopay }
    closeDialog()
    if (item) {
      // An amount that differs from month to month is no longer said for each.
      const amounts = value === item.amount ? item.amounts : undefined
      const undo = updateRecurring(item.id, { ...fields, amounts, ...(isTransfer ? { to } : {}) })
      toast(`Changed ${called}`, { type: "success", action: { label: "Undo", onClick: undo } })
      return
    }
    const undo = addRecurring(isTransfer ? { ...fields, kind, to } : { ...fields, kind })
    toast(`Added ${called}`, {
      description: `First on ${formatDate(due, "long")}.`,
      type: "success",
      action: { label: "Undo", onClick: undo },
    })
  }

  function stop() {
    if (!item) return
    closeDialog()
    const undo = stopRecurring(item.id)
    toast(`Stopped ${item.name}`, {
      description: "What has been paid stays paid.",
      action: { label: "Undo", onClick: undo },
    })
  }

  const choose = (accounts: Account[]) =>
    accounts.map((each) => (
      <NativeSelectOption key={each.id} value={each.id}>
        {each.name}
      </NativeSelectOption>
    ))

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-5">
      <DialogHeader className="pe-8">
        <DialogTitle>{item ? `Change ${item.name}` : asks.title}</DialogTitle>
      </DialogHeader>

      {item ? null : (
        <SegmentedControl
          aria-label="Kind"
          size="sm"
          className="self-start max-sm:w-full max-sm:[&>button]:flex-1 max-sm:[&>button]:justify-center max-sm:[&>button]:px-0"
          options={kinds.map((each) => ({ value: each, label: ASKS[each].label }))}
          value={kind}
          onValueChange={(next) => setWanted(next as Kind)}
        />
      )}

      {isTransfer ? (
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <Field label={asks.account}>
            {(control) => (
              <NativeSelect {...control} className="w-full" value={account} onChange={(event) => setFrom(event.target.value)}>
                {choose(sources)}
              </NativeSelect>
            )}
          </Field>
          <Field label="To">
            {(control) => (
              <NativeSelect {...control} className="w-full" value={to} onChange={(event) => setInto(event.target.value)}>
                {choose(destinations)}
              </NativeSelect>
            )}
          </Field>
        </div>
      ) : (
        <Field label="Name" error={errors.name}>
          {(control) => (
            <Input
              {...control}
              name="name"
              autoComplete="off"
              placeholder={asks.example}
              className="h-9"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </Field>
      )}

      {isPayment ? (
        <p className="text-muted-foreground">It pays all that the card owes on the day.</p>
      ) : (
        <AmountField
          label="Amount"
          name="amount"
          error={errors.amount}
          value={amount}
          onChange={(text) => {
            setAmount(text)
            setErrors({ ...errors, amount: undefined })
          }}
        />
      )}

      {isTransfer ? null : (
        <div className={isCost ? "grid gap-x-4 gap-y-5 sm:grid-cols-2" : undefined}>
          {isCost ? (
            <Field label="Category">
              {(control) => (
                <NativeSelect
                  {...control}
                  className="w-full"
                  value={category}
                  onChange={(event) => setPicked(event.target.value as Spending)}
                >
                  {SPENDING.map((each) => (
                    <NativeSelectOption key={each}>{each}</NativeSelectOption>
                  ))}
                </NativeSelect>
              )}
            </Field>
          ) : null}
          <Field label={asks.account}>
            {(control) => (
              <NativeSelect {...control} className="w-full" value={account} onChange={(event) => setFrom(event.target.value)}>
                {choose(sources)}
              </NativeSelect>
            )}
          </Field>
        </div>
      )}

      <Field
        label="Day of the month"
        hint={`${due < state.today ? "It was due" : item ? "Next" : "First"} on ${formatDate(due, "long")}.`}
      >
        {(control) => (
          <NativeSelect {...control} className="w-full" value={day} onChange={(event) => setDay(Number(event.target.value))}>
            {DAYS.map((each) => (
              <NativeSelectOption key={each} value={each}>
                {each}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </Field>

      {kind === "income" ? null : (
        <label className="flex items-start justify-between gap-6">
          <span className="min-w-0">
            <span id={`${id}-autopay`} className="block font-medium">
              {isTransfer ? "Goes out by itself" : "Pays itself"}
            </span>
            <span id={`${id}-autopay-hint`} className="mt-0.5 block text-pretty text-muted-foreground">
              {autopay ? "On the day, without you." : "It waits for you on Bills."}
            </span>
          </span>
          <Switch
            aria-labelledby={`${id}-autopay`}
            aria-describedby={`${id}-autopay-hint`}
            className="mt-0.5"
            checked={autopay}
            onCheckedChange={setAutopay}
          />
        </label>
      )}

      <div className="flex items-center justify-end gap-2 border-t pt-4">
        {item ? (
          <Button type="button" variant="ghost" size="lg" className="me-auto text-destructive hover:text-destructive" onClick={stop}>
            Stop it
          </Button>
        ) : null}
        <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
        <Button type="submit" size="lg">
          {item ? "Save" : `Add ${kind === "income" ? "pay" : ASKS[kind].label.toLowerCase()}`}
        </Button>
      </div>
    </form>
  )
}
