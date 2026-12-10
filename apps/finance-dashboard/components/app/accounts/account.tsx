"use client"

import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftRight, Plus } from "lucide-react"

import { PageHeader } from "@/components/app/page-header"
import { Button } from "@/components/ui/button"
import { openDialog } from "@/lib/dialogs"
import { accountOf, owedOn } from "@/lib/finance/balances"
import type { Account } from "@/lib/finance/types"
import { useAppState } from "@/lib/store"

import { AccountTransactions } from "./account-transactions"
import { Balance } from "./balance"
import { Details } from "./details"
import { KINDS } from "./groups"
import { Holdings } from "./holdings"
import { ThisMonth } from "./this-month"

/** One account: what is in it, how it got there, and what went through it. */
export function AccountPage({ id }: { id: string }) {
  const account = accountOf(useAppState(), id)
  if (!account) notFound()
  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader
        back={{ label: "Accounts", href: "/accounts" }}
        title={account.name}
        description={`${KINDS[account.kind]} at ${account.institution}, ending in ${account.last4}`}
        actions={<Actions account={account} />}
      />
      <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Balance account={account} />
        {/* Beside everything on a wide screen, and between the two on a narrow one. */}
        <div className="flex flex-col gap-4 @4xl:sticky @4xl:top-20 @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1">
          <ThisMonth account={account} />
          <Details account={account} />
        </div>
        {account.kind === "brokerage" ? <Holdings /> : <AccountTransactions account={account} />}
      </div>
    </div>
  )
}

function Actions({ account }: { account: Account }) {
  const state = useAppState()
  const owed = owedOn(state)
  // Investments move with the market, and nothing is bought here by hand.
  if (account.kind === "brokerage")
    return (
      <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/investments" />}>
        See investments
      </Button>
    )
  return (
    <>
      <Button size="lg" variant="outline" onClick={() => openDialog({ kind: "transaction", account: account.id })}>
        <Plus data-icon="inline-start" /> Add transaction
      </Button>
      {account.kind === "credit" ? (
        <Button size="lg" disabled={owed <= 0} onClick={() => openDialog({ kind: "transfer", to: account.id, amount: owed })}>
          {owed > 0 ? "Pay the card" : "Paid off"}
        </Button>
      ) : (
        <Button
          size="lg"
          onClick={() => openDialog({ kind: "transfer", from: account.id, to: account.id === "savings" ? "checking" : "savings" })}
        >
          <ArrowLeftRight data-icon="inline-start" /> Move money
        </Button>
      )}
    </>
  )
}
