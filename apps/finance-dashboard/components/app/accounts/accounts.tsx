"use client"

import { ArrowLeftRight, Plus } from "lucide-react"

import { FirstAccount } from "@/components/app/first-account"
import { PageHeader } from "@/components/app/page-header"
import { Button } from "@/components/ui/button"
import { openDialog } from "@/lib/dialogs"
import { canMove } from "@/lib/finance/balances"
import { useAppState } from "@/lib/store"

import { AccountList } from "./account-list"
import { OverTime } from "./over-time"
import { Standing } from "./standing"

const ABOUT = "What you have, and what you owe."

/** Everything you have and owe: what it comes to, where it is kept, and how it got there. */
export function Accounts() {
  const state = useAppState()
  if (!state.accounts.length) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Accounts" description={ABOUT} />
        <FirstAccount
          title="No accounts yet"
          description="Add one with what is in it today. What you have, what you owe and how it changes show here."
          className="min-h-112"
        />
      </div>
    )
  }

  const isMovable = canMove(state)
  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader
        title="Accounts"
        description={ABOUT}
        actions={
          <>
            <Button size="lg" variant={isMovable ? "outline" : "default"} onClick={() => openDialog({ kind: "account" })}>
              <Plus data-icon="inline-start" /> Add an account
            </Button>
            {isMovable ? (
              <Button size="lg" onClick={() => openDialog({ kind: "transfer" })}>
                <ArrowLeftRight data-icon="inline-start" /> Move money
              </Button>
            ) : null}
          </>
        }
      />
      <Standing />
      <div className="grid gap-4 @4xl:grid-cols-2">
        <AccountList />
        <OverTime />
      </div>
    </div>
  )
}
