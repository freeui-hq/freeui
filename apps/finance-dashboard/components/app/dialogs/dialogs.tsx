"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { closeDialog, openDialog, useOpenDialog, type OpenDialog } from "@/lib/dialogs"
import { accountsOf } from "@/lib/finance/balances"
import { useAppState } from "@/lib/store"

import { AccountForm } from "./account-form"
import { BillForm } from "./bill-form"
import { TransactionForm } from "./transaction-form"
import { TransferForm } from "./transfer-form"

/** Draws whichever dialog is open. See lib/dialogs.ts for how a page opens one. */
export function Dialogs() {
  const open = useOpenDialog()
  const popup = React.useRef<HTMLDivElement>(null)
  // What was open last stays drawn while it closes. One that opens over another begins afresh.
  const [{ shown, count }, setShown] = React.useState({ shown: open, count: 0 })
  if (open && open !== shown) setShown({ shown: open, count: count + 1 })

  return (
    <Dialog open={open !== null} onOpenChange={(next) => !next && closeDialog()}>
      <DialogContent
        ref={popup}
        // A form can mark the field to start in. React's autoFocus would take focus before the
        // dialog notes where to return it. On touch screens the dialog itself takes it, so the
        // keyboard stays closed until a field is tapped.
        initialFocus={(by) => (by === "touch" ? true : (popup.current?.querySelector<HTMLElement>("[data-start]") ?? true))}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-md"
      >
        {shown ? <Form key={count} dialog={shown} /> : null}
      </DialogContent>
    </Dialog>
  )
}

/** The form of a dialog or, while there is no account for it to be about, the way to one. */
function Form({ dialog }: { dialog: OpenDialog }) {
  const state = useAppState()
  const cash = accountsOf(state, "checking", "savings").length
  const cards = accountsOf(state, "credit").length

  switch (dialog.kind) {
    case "transaction":
      if (!cash && !cards) {
        return (
          <AccountFirst title="Add a transaction" next={dialog}>
            A transaction goes through an account, and there is none to choose from yet.
          </AccountFirst>
        )
      }
      return <TransactionForm transaction={dialog.transaction} account={dialog.account} />
    case "transfer":
      if (!cash || state.accounts.length < 2) {
        return (
          <AccountFirst title="Move money" next={dialog}>
            {cash ? "It takes two accounts to move money between, and there is one so far." : "There is no checking or savings account to move it from yet."}
          </AccountFirst>
        )
      }
      return <TransferForm from={dialog.from} to={dialog.to} amount={dialog.amount} />
    case "bill":
      // Pay comes into an account that holds money, and a card does not.
      if (!cash && (!cards || dialog.bill === "income")) {
        return (
          <AccountFirst title={dialog.bill === "income" ? "Add your pay" : "Add a bill"} next={dialog}>
            {dialog.bill === "income"
              ? "Pay comes into a checking or savings account, and there is none yet."
              : "Bills are paid from an account, and there is none to choose from yet."}
          </AccountFirst>
        )
      }
      return <BillForm bill={dialog.bill} />
    case "account":
      return <AccountForm account={dialog.account} next={dialog.next} />
  }
}

function AccountFirst({ title, next, children }: { title: string; next: OpenDialog; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5">
      <DialogHeader className="pe-8">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{children}</DialogDescription>
      </DialogHeader>
      <div className="flex justify-end gap-2 border-t pt-4">
        <DialogClose render={<Button type="button" variant="outline" size="lg" />}>Cancel</DialogClose>
        <Button
          size="lg"
          data-start
          onClick={(event) => {
            // This button goes away, and the dialog stays.
            event.currentTarget.closest<HTMLElement>("[role=dialog]")?.focus()
            openDialog({ kind: "account", next })
          }}
        >
          Add an account
        </Button>
      </div>
    </div>
  )
}
