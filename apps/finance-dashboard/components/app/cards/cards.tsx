"use client"

import * as React from "react"

import { TransactionRow } from "@/components/app/accounts/transaction-row"
import { PageHeader } from "@/components/app/page-header"
import { Panel } from "@/components/app/panel"
import { ViewAll } from "@/components/app/view-all"
import { chargesOn } from "@/lib/finance/accounts"
import { accountName } from "@/lib/finance/balances"
import { accountHref } from "@/lib/paths"
import { useAppState } from "@/lib/store"

import { CardControls } from "./card-controls"
import { CardSpending } from "./card-spending"
import { PaymentCard } from "./payment-card"

/** The cards themselves, and what can be done with the one that is chosen. */
export function Cards() {
  const state = useAppState()
  const { cards, transactions } = state
  const [chosen, setChosen] = React.useState(cards[0]?.id)
  const card = cards.find((each) => each.id === chosen) ?? cards[0]
  if (!card) return <PageHeader title="Cards" description="You have no cards yet." />

  const charges = chargesOn(transactions, card)
  return (
    <div className="@container flex flex-col gap-6">
      <PageHeader title="Cards" description="Spend, freeze and set limits." />

      <div className="grid items-start gap-x-8 gap-y-6 @4xl:grid-cols-[26rem_minmax(0,1fr)]">
        <fieldset className="grid min-w-0 gap-5 @2xl:grid-cols-2 @4xl:grid-cols-1">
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
      </div>

      <div className="grid gap-x-8 gap-y-4 @4xl:grid-cols-[26rem_minmax(0,1fr)]">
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
