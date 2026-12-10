"use client"

import * as React from "react"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { closeDialog, useOpenDialog } from "@/lib/dialogs"

import { TransactionForm } from "./transaction-form"
import { TransferForm } from "./transfer-form"

/** Draws whichever dialog is open. See lib/dialogs.ts for how a page opens one. */
export function Dialogs() {
  const open = useOpenDialog()
  // What was open last stays drawn while it closes.
  const [shown, setShown] = React.useState(open)
  if (open && open !== shown) setShown(open)

  return (
    <Dialog open={open !== null} onOpenChange={(next) => !next && closeDialog()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-md">
        {shown?.kind === "transaction" ? (
          <TransactionForm transaction={shown.transaction} account={shown.account} />
        ) : shown?.kind === "transfer" ? (
          <TransferForm from={shown.from} to={shown.to} amount={shown.amount} />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
