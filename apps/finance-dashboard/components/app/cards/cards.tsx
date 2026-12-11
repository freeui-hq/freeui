"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { TransactionRow } from "@/components/app/accounts/transaction-row"
import { Empty } from "@/components/app/empty"
import { PageHeader } from "@/components/app/page-header"
import { Panel } from "@/components/app/panel"
import { ViewAll } from "@/components/app/view-all"
import { Button } from "@/components/ui/button"
import { openDialog } from "@/lib/dialogs"
import { chargesOn } from "@/lib/finance/accounts"
import { accountName } from "@/lib/finance/balances"
import { accountHref } from "@/lib/paths"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { CardControls } from "./card-controls"
import { CardSpending } from "./card-spending"
import { BlankCard, PaymentCard } from "./payment-card"

const ABOUT = "Spend, freeze and set limits."

/** The cards themselves, and what can be done with the one that is chosen. */
export function Cards() {
  const state = useAppState()
  const { cards, transactions } = state
  const [chosen, setChosen] = React.useState(cards[0]?.id)
  const card = cards.find((each) => each.id === chosen) ?? cards[0]
  if (!card) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Cards" description={ABOUT} />
        <Empty
          drawing={<BlankCard className="w-60" />}
          title="No cards yet"
          action={
            <Button size="lg" onClick={() => openDialog({ kind: "account" })}>
              <Plus data-icon="inline-start" /> Add an account
            </Button>
          }
        >
          A checking account or a credit card brings a card with it, to freeze and to set limits on.
        </Empty>
      </div>
    )
  }

  const charges = chargesOn(transactions, card)
  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader title="Cards" description={ABOUT} />

      <div
        className={cn(
          "grid gap-x-8 gap-y-6 @4xl:grid-cols-[26rem_minmax(0,1fr)]",
          // Two cards are as tall as what can be done with one. Under one alone there is room for what it spent.
          cards.length > 1
            ? "*:nth-2:self-start"
            : "@4xl:grid-rows-[auto_1fr_auto] @4xl:*:nth-2:row-span-2 @4xl:*:nth-3:row-span-2 @4xl:*:nth-3:self-start"
        )}
      >
        <fieldset className="grid min-w-0 gap-5 self-start @2xl:grid-cols-2 @4xl:grid-cols-1">
          <legend className="sr-only">Choose a card</legend>
          {cards.map((each) => (
            <label key={each.id} className="group/choice relative min-w-0 cursor-pointer">
              <input
                type="radio"
                name="card"
                value={each.id}
                checked={each.id === card.id}
                onChange={() => setChosen(each.id)}
                className="sr-only"
              />
              <span className="sr-only">
                {each.name}
                {each.last4 ? `, ending in ${each.last4}` : ""}
                {each.frozen ? ", frozen" : ""}
              </span>
              <PaymentCard
                card={each}
                className="outline-offset-4 outline-primary group-has-checked/choice:outline-2 group-has-focus-visible/choice:ring-[3px] group-has-focus-visible/choice:ring-ring/60"
              />
            </label>
          ))}
        </fieldset>
        <CardControls key={card.id} card={card} />
        <CardSpending card={card} charges={charges} />
        <Panel
          title="Latest transactions"
          actions={<ViewAll href={accountHref(card.account)} what={`of ${accountName(state, card.account)}`} />}
        >
          {charges.length ? (
            <ul className="-mx-2.5 -mb-2 flex flex-col">
              {charges.slice(0, 5).map((t) => (
                <li key={t.id}>
                  <TransactionRow transaction={t} dated />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing yet. What this card buys shows up here.</p>
          )}
        </Panel>
      </div>
    </div>
  )
}
