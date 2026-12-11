"use client"

import * as React from "react"

import { Panel } from "@/components/app/panel"
import { ViewAll } from "@/components/app/view-all"
import { Button } from "@/components/ui/button"
import { byDay } from "@/lib/finance/accounts"
import type { Account } from "@/lib/finance/types"
import { dayName } from "@/lib/format"
import { transactionsPath } from "@/lib/paths"
import { useStore } from "@/lib/store"

import { TransactionRow } from "./transaction-row"

const PAGE = 15

/** Everything that went through an account, by day, a page at a time. */
export function AccountTransactions({ account }: { account: Account }) {
  const today = useStore("today")
  const transactions = useStore("transactions").filter((t) => t.account === account.id)
  const [count, setCount] = React.useState(PAGE)
  const list = React.useRef<HTMLDivElement>(null)
  const left = transactions.length - count

  function showMore() {
    setCount(count + PAGE)
    // On to the first of the new ones, once they are there.
    requestAnimationFrame(() => list.current?.querySelectorAll("button")[count]?.focus({ preventScroll: true }))
  }

  return (
    <Panel
      title="Transactions"
      actions={
        transactions.length ? <ViewAll href={transactionsPath({ account: account.id })} what={`of ${account.name}'s transactions`} /> : null
      }
    >
      {transactions.length ? (
        <div ref={list} className="-mx-2.5 -mb-2 flex flex-col gap-4">
          {byDay(transactions.slice(0, count)).map((day) => (
            <div key={day.date}>
              <h3 className="px-2.5 pb-1 text-xs font-medium text-muted-foreground">{dayName(day.date, today)}</h3>
              <ul className="flex flex-col">
                {day.transactions.map((t) => (
                  <li key={t.id}>
                    <TransactionRow transaction={t} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Nothing yet. Add a transaction, or move money here.</p>
      )}
      {left > 0 ? (
        <Button variant="outline" size="lg" onClick={showMore}>
          Show more <span className="font-normal text-muted-foreground">{left} left</span>
        </Button>
      ) : null}
    </Panel>
  )
}
