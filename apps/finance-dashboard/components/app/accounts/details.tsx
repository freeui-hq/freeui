"use client"

import * as React from "react"
import Link from "next/link"

import { Panel } from "@/components/app/panel"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { openDialog } from "@/lib/dialogs"
import type { Account } from "@/lib/finance/types"
import { formatDate } from "@/lib/format"
import { useStore } from "@/lib/store"

import { KINDS } from "./groups"

/** The facts of an account. */
export function Details({ account }: { account: Account }) {
  const cards = useStore("cards").filter((card) => card.account === account.id)
  return (
    <Panel
      title="Details"
      // Room for a finger between the button and the one under it.
      className="pointer-coarse:gap-6"
      actions={
        <Button variant="ghost" className="-me-2.5 text-muted-foreground" onClick={() => openDialog({ kind: "account", account })}>
          Change
        </Button>
      }
    >
      <dl className="flex flex-col gap-3 text-sm">
        {account.last4 ? (
          <Detail label="Ends in">
            <span className="-my-1 -me-2 flex items-center gap-1">
              {account.last4}
              <CopyButton value={account.last4} aria-label="Copy the last four digits" />
            </span>
          </Detail>
        ) : null}
        <Detail label="Kind">{KINDS[account.kind]}</Detail>
        {account.institution ? <Detail label="Held at">{account.institution}</Detail> : null}
        {account.opened ? <Detail label="Opened">{formatDate(account.opened, "full")}</Detail> : null}
        {cards.map((card) => (
          <Detail key={card.id} label="Card">
            <Link
              href="/cards"
              className="rounded-sm underline decoration-border underline-offset-4 transition-colors outline-none hover:decoration-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {card.name}
              {card.frozen ? ", frozen" : ""}
            </Link>
          </Detail>
        ))}
      </dl>
    </Panel>
  )
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-end">{children}</dd>
    </div>
  )
}
