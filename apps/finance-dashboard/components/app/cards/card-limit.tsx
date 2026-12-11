"use client"

import * as React from "react"

import { toast } from "@/components/app/toast"
import { Slider } from "@/components/ui/slider"
import { LOCALE } from "@/lib/config"
import { accountOf } from "@/lib/finance/balances"
import { thisMonth } from "@/lib/finance/spending"
import type { Card } from "@/lib/finance/types"
import { formatDate, formatMoney, formatWhole, moneyOptions } from "@/lib/format"
import { updateCard, useAppState, type Undo } from "@/lib/store"
import { cn } from "@/lib/utils"

/** As far as the slider goes on a card whose account has no limit of its own, and how far it goes at a time. */
const MOST = 5000
const STEP = 100

/** The slider counts its thumbs, so one value comes back in a list of one. */
const only = (value: number | readonly number[]) => (typeof value === "number" ? value : (value[0] ?? 0))

/** What a card may spend in a month, on a scale that also shows what it has spent. */
export function CardLimit({ card, spent }: { card: Card; spent: number }) {
  const state = useAppState()
  const id = React.useId()
  // Where the thumb is while it is dragged. It is saved when it is let go.
  const [held, setHeld] = React.useState<number>()
  // As far as it goes is without a limit.
  const most = Math.max(accountOf(state, card.account)?.limit ?? MOST, (card.monthlyLimit ?? 0) + STEP)
  const wanted = held ?? card.monthlyLimit ?? most
  const limit = wanted < most ? wanted : undefined
  const over = limit !== undefined && spent > limit

  // Arrow keys save at every step, so the steps taken in one visit share a toast that undoes them all.
  const steps = React.useRef<Undo[]>([])
  const last = React.useRef(0)
  function save(to: number) {
    const next = to < most ? to : undefined
    setHeld(undefined)
    if (next === card.monthlyLimit) return
    const taken = steps.current
    taken.push(updateCard(card.id, { monthlyLimit: next }))
    toast.dismiss(last.current)
    last.current = toast(
      next === undefined ? (
        `${card.name} has no monthly limit`
      ) : (
        <>
          {card.name} can spend <span className="tabular-nums">{formatWhole(next)}</span> a month
        </>
      ),
      { action: { label: "Undo", onClick: () => taken.forEach((undo) => undo()) } }
    )
  }

  return (
    <div onBlur={() => (steps.current = [])}>
      <p className="flex items-baseline justify-between gap-4">
        <span id={id} className="text-sm font-medium">
          Monthly limit
        </span>
        <span className="text-lg font-semibold tracking-tight tabular-nums">{limit === undefined ? "None" : formatWhole(limit)}</span>
      </p>
      <div className="relative isolate mt-3">
        <Slider
          aria-labelledby={id}
          min={0}
          max={most}
          step={STEP}
          largeStep={500}
          locale={LOCALE}
          format={{ ...moneyOptions, maximumFractionDigits: 0 }}
          value={[wanted]}
          onValueChange={(value) => setHeld(only(value))}
          onValueCommitted={(value) => save(only(value))}
          className="**:data-[slot=slider-range]:bg-primary/25 **:data-[slot=slider-thumb]:z-10 **:data-[slot=slider-thumb]:size-4 **:data-[slot=slider-track]:h-2!"
        />
        <div
          aria-hidden
          className={cn("pointer-events-none absolute inset-y-0 start-0 my-auto h-2 rounded-full", over ? "bg-destructive" : "bg-primary")}
          style={{ width: `${Math.min(1, spent / most) * 100}%` }}
        />
      </div>
      <p className="mt-3 flex flex-wrap justify-between gap-x-4 text-sm text-muted-foreground">
        <span>
          <span className="tabular-nums">{formatMoney(spent)}</span> spent in {formatDate(thisMonth(state), "month")}
        </span>
        {limit === undefined ? null : (
          <span className={cn(over && "font-medium text-destructive")}>
            <span className="tabular-nums">{formatMoney(Math.abs(limit - spent))}</span> {over ? "over, so nothing more can be charged" : "left"}
          </span>
        )}
      </p>
    </div>
  )
}
