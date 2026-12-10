"use client"

import * as React from "react"
import { CalendarClock, CreditCard, ReceiptText, TrendingUp } from "lucide-react"

import { Amount } from "@/components/app/amount"
import { toast } from "@/components/app/toast"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { LOCALE } from "@/lib/config"
import { closeDialog } from "@/lib/dialogs"
import { belongingTo } from "@/lib/finance/accounts"
import { netWorthOn } from "@/lib/finance/balances"
import type { Account } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"
import { removeAccount, useAppState } from "@/lib/store"

const list = new Intl.ListFormat(LOCALE, { type: "conjunction" })

/** The names of some things, as many as there is room for. */
function named(things: { name: string }[]) {
  const names = things.map(({ name }) => name)
  return list.format(names.length > 3 ? [...names.slice(0, 2), `${names.length - 2} more`] : names)
}

/** Says what goes with an account, before it does. */
export function RemoveAccount({ account, onKeep }: { account: Account; onKeep: () => void }) {
  const state = useAppState()
  const { transactions, recurring, cards, holdings } = belongingTo(state, account.id)
  const goes = [
    { icon: ReceiptText, count: transactions.length, what: "transaction", which: "" },
    { icon: CalendarClock, count: recurring.length, what: "monthly payment", which: named(recurring) },
    { icon: CreditCard, count: cards.length, what: "card", which: named(cards) },
    { icon: TrendingUp, count: holdings.length, what: "investment", which: "" },
  ].filter(({ count }) => count > 0)
  const others = state.accounts.filter(({ id }) => id !== account.id)

  const title = React.useRef<HTMLHeadingElement>(null)
  // It takes the place of the form, and of what was pressed in it.
  React.useEffect(() => title.current?.focus(), [])

  function remove() {
    closeDialog()
    const undo = removeAccount(account.id)
    toast(`Removed ${account.name}`, { action: { label: "Undo", onClick: undo } })
  }

  return (
    <div className="flex flex-col gap-5">
      <DialogHeader className="pe-8">
        <DialogTitle ref={title} tabIndex={-1} className="outline-none">
          Remove {account.name}?
        </DialogTitle>
        <DialogDescription>{goes.length ? "These go with it." : "Nothing else goes with it."}</DialogDescription>
      </DialogHeader>
      {goes.length ? (
        <ul className="flex flex-col gap-3 rounded-xl border p-3.5">
          {goes.map(({ icon: Icon, count, what, which }) => (
            <li key={what} className="flex gap-3">
              <Icon aria-hidden strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <p className="min-w-0">
                {count === 1 ? `1 ${what}` : `${count} ${what}s`}
                {which ? <span className="block text-pretty text-muted-foreground">{which}</span> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="text-pretty text-muted-foreground">
        Your net worth will be <Amount>{formatMoney(netWorthOn({ ...state, accounts: others }))}</Amount>.
        {others.length ? " Money you moved between it and your other accounts stays in theirs." : ""}
      </p>
      <div className="flex justify-end gap-2 border-t pt-4">
        <Button variant="outline" size="lg" onClick={onKeep}>
          Keep it
        </Button>
        <Button variant="destructive" size="lg" onClick={remove}>
          Remove account
        </Button>
      </div>
    </div>
  )
}
