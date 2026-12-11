"use client"

import * as React from "react"
import { Globe, Nfc, PackageSearch, Plane, Snowflake, type LucideIcon } from "lucide-react"

import { Panel } from "@/components/app/panel"
import { toast } from "@/components/app/toast"
import { HoldButton } from "@/components/ui/hold-button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cardPayment, chargesOn } from "@/lib/finance/accounts"
import { accountName, accountOf, owedOn } from "@/lib/finance/balances"
import { costOf, inMonth, thisMonth } from "@/lib/finance/spending"
import type { Card } from "@/lib/finance/types"
import { formatDate } from "@/lib/format"
import { updateCard, useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { CardLimit } from "./card-limit"

/** Where a card may be used. */
const USES = [
  { id: "online", icon: Globe, label: "Online payments", hint: "Shops and subscriptions on the web" },
  { id: "contactless", icon: Nfc, label: "Contactless payments", hint: "Paying with a tap" },
  { id: "abroad", icon: Plane, label: "Payments abroad", hint: "Shops and cash machines in other countries" },
] as const

/** What a frozen card does. Bills paid in the app go out of its account, without it. */
const FROZEN = "Shops and subscriptions cannot charge it. Bills you pay here still go through."

/** When a credit card is paid off, and who sees to it. */
function paymentOf({ status, due, paidBy, next, recurring }: NonNullable<ReturnType<typeof cardPayment>>) {
  if (status === "overdue") return `Its payment was due on ${formatDate(due, "long")}.`
  const day = paidBy ? next : due
  if (!day) return "Its last payment is made."
  return recurring.autopay
    ? `Paid off in full on ${formatDate(day, "long")}.`
    : `Yours to pay off on ${formatDate(day, "long")}.`
}

/** Everything that can be done with a card. */
export function CardControls({ card }: { card: Card }) {
  const state = useAppState()
  const account = accountOf(state, card.account)
  const payment = account && cardPayment(state, account)
  const freeze = React.useRef<HTMLElement>(null)
  // A card that has been unfrozen since it was lost has been found.
  const lost = card.frozen && card.lost === true

  /** Changes the card, and says so with a way back. */
  function change(next: Partial<Card>, message: string, description?: string) {
    const undo = updateCard(card.id, next)
    toast(message, { description, action: { label: "Undo", onClick: undo } })
  }

  return (
    <Panel
      title={card.name}
      description={
        account?.kind === "credit"
          ? payment
            ? paymentOf(payment)
            : owedOn(state, state.today, [account]) === 0
              ? "It owes nothing."
              : "Nothing pays it off by itself yet."
          : `Spends from ${accountName(state, card.account)}.`
      }
    >
      <Toggle
        ref={freeze}
        icon={Snowflake}
        label="Freeze this card"
        hint={
          lost
            ? `Reported lost. ${FROZEN}`
            : card.frozen
              ? `Frozen. ${FROZEN}`
              : "Shops and subscriptions cannot charge it until you unfreeze it."
        }
        on={card.frozen}
        onChange={(frozen) =>
          frozen
            ? change({ frozen, lost: false }, `${card.name} is frozen`, FROZEN)
            : change({ frozen, lost: false }, `${card.name} is unfrozen`, lost ? "We have called off the new one." : undefined)
        }
        className={cn("-mx-3 rounded-xl px-3 py-3.5 transition-colors", card.frozen ? "bg-accent" : "bg-muted/70")}
      />

      <CardLimit card={card} spent={costOf(inMonth(chargesOn(state.transactions, card), thisMonth(state)))} />

      <div className="flex flex-col gap-4 border-t pt-5">
        {USES.map(({ id, icon, label, hint }) => (
          <Toggle
            key={id}
            icon={icon}
            label={label}
            hint={hint}
            on={card[id]}
            onChange={(on) => change({ [id]: on }, `${label} are ${on ? "on" : "off"}`, card.name)}
          />
        ))}
      </div>

      <ReportLost
        lost={lost}
        onReport={() =>
          change({ frozen: true, lost: true }, `${card.name} is reported lost`, "It is frozen, and a new one is on its way.")
        }
        onDone={() => freeze.current?.focus()}
      />
    </Panel>
  )
}

/** Reports the card lost. Once it has been, it says what happens now. */
function ReportLost({ lost, onReport, onDone }: { lost: boolean; onReport: () => void; onDone: () => void }) {
  // The button stays until it is let go, or the key that holds it would press whatever came next.
  const [held, setHeld] = React.useState(false)
  const isHeld = React.useRef(false)
  function hold(next: boolean) {
    isHeld.current = next
    setHeld(next)
  }
  function letGo() {
    if (!isHeld.current) return
    hold(false)
    onDone()
  }
  return (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t pt-5"
      onPointerUp={letGo}
      onKeyUp={letGo}
      onBlur={letGo}
      // A screen reader holds nothing.
      onClick={letGo}
    >
      <PackageSearch aria-hidden className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
      <div className="min-w-0 flex-1 basis-56 text-sm">
        <p className="font-medium">{lost ? "A new card is on its way" : "Lost or stolen?"}</p>
        <p className="text-muted-foreground">
          {lost ? "If you find this one, unfreeze it and we call the new one off." : "We freeze it and send you a new one."}
        </p>
      </div>
      {lost && !held ? null : (
        <HoldButton
          variant="destructive"
          className="h-9 rounded-lg px-3 @max-md:w-full"
          againLabel="Press again to report it lost"
          confirmedLabel="Reported"
          onConfirm={() => {
            hold(true)
            onReport()
          }}
        >
          Hold to report it lost
        </HoldButton>
      )}
    </div>
  )
}

/** A switch, with what it does beside it. */
function Toggle({
  icon: Icon,
  label,
  hint,
  on,
  onChange,
  className,
  ref,
}: {
  icon: LucideIcon
  label: string
  hint: string
  on: boolean
  onChange: (on: boolean) => void
  className?: string
  ref?: React.Ref<HTMLElement>
}) {
  const id = React.useId()
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
      <div className="min-w-0 flex-1 text-sm">
        <Label htmlFor={id} className="leading-5">
          {label}
        </Label>
        <p id={`${id}-hint`} className="text-pretty text-muted-foreground">
          {hint}
        </p>
      </div>
      <Switch ref={ref} id={id} aria-describedby={`${id}-hint`} checked={on} onCheckedChange={onChange} />
    </div>
  )
}
