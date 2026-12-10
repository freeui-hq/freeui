"use client"

import { ArrowLeftRight, Plus } from "lucide-react"

import { PageHeader } from "@/components/app/page-header"
import { Button } from "@/components/ui/button"
import { openDialog } from "@/lib/dialogs"

import { AccountList } from "./account-list"
import { OverTime } from "./over-time"
import { Standing } from "./standing"

/** Everything you have and owe: what it comes to, where it is kept, and how it got there. */
export function Accounts() {
  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader
        title="Accounts"
        description="What you have, and what you owe."
        actions={
          <>
            <Button size="lg" variant="outline" onClick={() => openDialog({ kind: "account" })}>
              <Plus data-icon="inline-start" /> Add an account
            </Button>
            <Button size="lg" onClick={() => openDialog({ kind: "transfer" })}>
              <ArrowLeftRight data-icon="inline-start" /> Move money
            </Button>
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
