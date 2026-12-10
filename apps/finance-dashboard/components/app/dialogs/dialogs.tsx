"use client"

import * as React from "react"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { closeDialog, useOpenDialog } from "@/lib/dialogs"

import { TransactionForm } from "./transaction-form"
import { TransferForm } from "./transfer-form"

/** Draws whichever dialog is open. See lib/dialogs.ts for how a page opens one. */
export function Dialogs() {
  const open = useOpenDialog()
  const popup = React.useRef<HTMLDivElement>(null)
  // What was open last stays drawn while it closes.
  const [shown, setShown] = React.useState(open)
  if (open && open !== shown) setShown(open)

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
        {shown?.kind === "transaction" ? (
          <TransactionForm transaction={shown.transaction} account={shown.account} />
        ) : shown?.kind === "transfer" ? (
          <TransferForm from={shown.from} to={shown.to} amount={shown.amount} />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
