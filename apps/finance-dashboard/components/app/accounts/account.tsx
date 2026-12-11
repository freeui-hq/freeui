"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeftRight, Plus } from "lucide-react"

import NotFound from "@/app/(app)/not-found"
import { PageHeader } from "@/components/app/page-header"
import { PagePlaceholder } from "@/components/app/page-placeholder"
import { Button } from "@/components/ui/button"
import { APP_NAME } from "@/lib/config"
import { openDialog } from "@/lib/dialogs"
import { accountOf, canMove, owedOn } from "@/lib/finance/balances"
import type { Account } from "@/lib/finance/types"
import { useAppState, useHasStarted } from "@/lib/store"

import { AccountTransactions } from "./account-transactions"
import { Balance } from "./balance"
import { Details } from "./details"
import { KINDS } from "./groups"
import { Holdings } from "./holdings"
import { ThisMonth } from "./this-month"
import { useTitle } from "./use-title"

const back = { label: "Accounts", href: "/accounts" }

export const AccountPlaceholder = () => <PagePlaceholder back={back} />

/** The page of an account that was added in the app. Its address says which. */
export function AddedAccountPage() {
  return <AccountPage id={useSearchParams().get("id") ?? ""} />
}

/** One account: what is in it, how it got there, and what went through it. */
export function AccountPage({ id }: { id: string }) {
  const state = useAppState()
  const hasStarted = useHasStarted()
  const router = useRouter()
  const account = accountOf(state, id)

  // An account that is removed while its page is open leads back to the others.
  const [wasHere, setWasHere] = React.useState(false)
  if (account && !wasHere) setWasHere(true)
  const isGone = wasHere && !account
  React.useEffect(() => {
    if (isGone) router.replace(back.href)
  }, [isGone, router])

  useTitle(account && `${account.name} · ${APP_NAME}`)

  if (!account) return hasStarted && !isGone ? <NotFound /> : <AccountPlaceholder />
  const { kind, name, institution, last4 } = account
  // Of investments that were added by hand, only what they are worth is known.
  const isWorth = kind === "brokerage" && !state.holdings.some((holding) => holding.account === id)
  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader
        back={back}
        title={name}
        description={`${KINDS[kind]}${institution ? ` at ${institution}` : ""}${last4 ? `, ending in ${last4}` : ""}`}
        actions={
          isWorth ? (
            <Button size="lg" onClick={() => openDialog({ kind: "account", account })}>
              Change what it is worth
            </Button>
          ) : (
            <Actions account={account} />
          )
        }
      />
      <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Balance account={account} />
        {/* Beside everything on a wide screen, and between the two on a narrow one. */}
        <div className="flex flex-col gap-4 @4xl:sticky @4xl:top-20 @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1">
          {isWorth ? null : <ThisMonth account={account} />}
          <Details account={account} />
        </div>
        <div className="flex min-w-0 flex-col gap-4 empty:hidden">
          {kind === "brokerage" && !isWorth ? <Holdings account={account} /> : null}
          {kind !== "brokerage" || state.transactions.some((t) => t.account === id) ? <AccountTransactions account={account} /> : null}
        </div>
      </div>
    </div>
  )
}

function Actions({ account }: { account: Account }) {
  const state = useAppState()
  const owed = owedOn(state, undefined, [account])
  const isMovable = canMove(state)
  // Investments move with the market, and nothing is bought here by hand.
  if (account.kind === "brokerage")
    return (
      <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/investments" />}>
        See investments
      </Button>
    )
  return (
    <>
      <Button
        size="lg"
        variant={isMovable ? "outline" : "default"}
        onClick={() => openDialog({ kind: "transaction", account: account.id })}
      >
        <Plus data-icon="inline-start" /> Add transaction
      </Button>
      {!isMovable ? null : account.kind === "credit" ? (
        <Button size="lg" disabled={owed <= 0} onClick={() => openDialog({ kind: "transfer", to: account.id, amount: owed })}>
          {owed > 0 ? "Pay the card" : "Paid off"}
        </Button>
      ) : (
        <Button
          size="lg"
          onClick={() => openDialog({ kind: "transfer", from: account.id })}
        >
          <ArrowLeftRight data-icon="inline-start" /> Move money
        </Button>
      )}
    </>
  )
}
