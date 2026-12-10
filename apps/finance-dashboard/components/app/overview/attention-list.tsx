"use client"

import Link from "next/link"
import { CircleAlert, Gauge, PiggyBank } from "lucide-react"

import { Amount } from "@/components/app/amount"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast-stack"
import { attention, type Attention } from "@/lib/finance/attention"
import { accountName } from "@/lib/finance/balances"
import type { State } from "@/lib/finance/types"
import { formatMoney } from "@/lib/format"
import { payBill, updateCard, useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

const ICONS = { overdue: CircleAlert, "over-budget": Gauge, unassigned: PiggyBank }

/** What the item says, and what it offers to do. */
function wording(state: State, item: Attention): { title: React.ReactNode; body: React.ReactNode; actions: React.ReactNode } {
  switch (item.kind) {
    case "overdue": {
      const { bill, days, frozenCard } = item
      const late = days === 1 ? "a day" : `${days} days`
      return {
        title: `${bill.recurring.name} could not take its payment`,
        body: (
          <>
            {frozenCard ? `Your ${frozenCard.kind} card is frozen, so ` : ""}
            <Amount>{formatMoney(bill.amount)}</Amount> is {late} overdue.
          </>
        ),
        actions: (
          <>
            {frozenCard ? (
              <Button
                variant="ghost"
                onClick={() => {
                  const undo = updateCard(frozenCard.id, { frozen: false })
                  toast(`${frozenCard.name} is unfrozen`, { action: { label: "Undo", onClick: undo } })
                }}
              >
                Unfreeze card
              </Button>
            ) : null}
            <Button
              variant="outline"
              onClick={() => {
                const undo = payBill(bill)
                toast(`Paid ${bill.recurring.name}`, {
                  description: (
                    <>
                      <Amount>{formatMoney(bill.amount)}</Amount> from{" "}
                      {accountName(state, bill.recurring.account).toLowerCase()}.
                    </>
                  ),
                  type: "success",
                  action: { label: "Undo", onClick: undo },
                })
              }}
            >
              Pay <Amount>{formatMoney(bill.amount)}</Amount>
            </Button>
          </>
        ),
      }
    }
    case "over-budget":
      return {
        title: `${item.category} is over budget`,
        body: (
          <>
            <Amount>
              {formatMoney(item.spent)} of {formatMoney(item.limit)}
            </Amount>{" "}
            spent this month.
          </>
        ),
        actions: <Button variant="outline" nativeButton={false} render={<Link href="/budgets" />}>See budgets</Button>,
      }
    case "unassigned":
      return {
        title: (
          <>
            <Amount>{formatMoney(item.amount)}</Amount> of your savings has no goal
          </>
        ),
        body: "Give it a job, and it stops looking like spending money.",
        actions: <Button variant="outline" nativeButton={false} render={<Link href="/goals" />}>Choose a goal</Button>,
      }
  }
}

/** What needs doing, each with the way to do it. Nothing to do shows nothing. */
export function AttentionList() {
  const state = useAppState()
  const items = attention(state)
  if (!items.length) return null
  return (
    <section aria-label="Needs your attention">
      <ul className="divide-y rounded-2xl border bg-card shadow-xs">
        {items.map((item) => {
          const Icon = ICONS[item.kind]
          const { title, body, actions } = wording(state, item)
          const urgent = item.kind === "overdue"
          return (
            <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3.5">
              <Icon
                aria-hidden
                strokeWidth={1.75}
                className={cn("size-5 shrink-0", urgent ? "text-destructive" : "text-muted-foreground")}
              />
              <div className="min-w-0 flex-1 basis-60 text-sm">
                <p className="font-medium text-balance">{title}</p>
                <p className="text-muted-foreground">{body}</p>
              </div>
              <div className="flex items-center gap-2 max-sm:ms-9">{actions}</div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
