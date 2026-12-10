"use client"

import { ChevronDown } from "lucide-react"

import { Panel } from "@/components/app/panel"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { NumberTicker } from "@/components/ui/number-ticker"
import { goalOutlook, goalTotals } from "@/lib/finance/goals"
import { monthlyAsked, monthlySaving } from "@/lib/finance/planning"
import type { Goal } from "@/lib/finance/types"
import { formatMoney, formatPercent, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"

/** A goal's part of the bar: one blue for them all, paler for each, and never as pale as the card. */
const shade = (i: number, count: number) =>
  `color-mix(in oklab, var(--primary) ${Math.round(100 - (38 * i) / Math.max(1, count - 1))}%, var(--card))`

/** What no goal has claimed: there, but not filled in. */
const UNCLAIMED =
  "repeating-linear-gradient(-45deg, color-mix(in oklab, var(--foreground) 22%, transparent) 0 1.5px, transparent 1.5px 5px), var(--muted)"

/** What goes into savings each month, and how much of that the goals ask for. */
function Monthly() {
  const state = useAppState()
  const saving = monthlySaving(state)
  const asked = monthlyAsked(state.goals)
  const money = (amount: number) => <span className="tabular-nums">{formatMoney(amount)}</span>
  if (!saving) {
    return (
      <p className="mt-1 text-sm text-pretty text-muted-foreground">
        Nothing goes in by itself each month{asked > 0 ? <>, and the goals ask for {money(asked)}</> : null}.
      </p>
    )
  }
  return (
    <p className="mt-1 text-sm text-pretty text-muted-foreground">
      {money(saving)} goes in each month
      {asked === 0 ? (
        "."
      ) : asked > saving ? (
        <>, but the goals ask for {money(asked)}.</>
      ) : asked === saving ? (
        ", and the goals share all of it."
      ) : (
        <>, and the goals share {money(asked)} of it.</>
      )}
    </p>
  )
}

/** The savings account as one bar: what each goal holds, and what none of them has claimed yet. */
export function SharedOut({
  onGive,
  onTake,
  onNew,
}: {
  onGive: (goal: Goal) => void
  onTake: (goal: Goal) => void
  onNew: () => void
}) {
  const state = useAppState()
  const { goals } = state
  const { savings, saved, unassigned } = goalTotals(state)
  // Money moved out of savings can leave the goals with more than there is.
  const short = unassigned < 0
  const whole = short ? saved : savings

  const parts = goals.map((goal, i) => ({ id: goal.id, name: goal.name, amount: goal.saved, fill: shade(i, goals.length) }))
  if (unassigned > 0) parts.push({ id: "unassigned", name: "No goal yet", amount: unassigned, fill: UNCLAIMED })
  const choices = goals.filter((goal) => (short ? goal.saved > 0 : goalOutlook(goal, state.today).left > 0))

  return (
    <Panel title="Savings, shared out">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <p className="text-3xl font-semibold tracking-tight">
            <NumberTicker value={savings} {...tickerMoney} />
          </p>
          <Monthly />
        </div>
        {unassigned === 0 ? null : (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-sm">
              {short ? "The goals hold " : ""}
              <span className="font-medium tabular-nums">{formatMoney(Math.abs(unassigned))}</span>
              {short ? " more than that" : " has no goal yet"}
            </p>
            {choices.length ? (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="secondary" />}>
                  {short ? "Take some back" : "Give it to a goal"}
                  <ChevronDown data-icon="inline-end" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
                  {choices.map((goal) => (
                    <DropdownMenuItem
                      key={goal.id}
                      className="justify-between gap-4 px-2 py-2"
                      onClick={() => (short ? onTake(goal) : onGive(goal))}
                    >
                      <span className="truncate">{goal.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {short ? "holds" : "needs"}{" "}
                        <span className="tabular-nums">{formatMoney(short ? goal.saved : goalOutlook(goal, state.today).left)}</span>
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="secondary" onClick={onNew}>
                Make a goal for it
              </Button>
            )}
          </div>
        )}
      </div>

      <div aria-hidden className="flex h-3.5 gap-0.5 overflow-hidden rounded-full bg-muted">
        {parts
          .filter((part) => part.amount > 0)
          .map((part) => (
            <span
              key={part.id}
              className="h-full basis-0 transition-[flex-grow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ flexGrow: part.amount, background: part.fill }}
            />
          ))}
      </div>

      <ul className="grid gap-x-6 gap-y-3 @md:grid-cols-2 @3xl:flex @3xl:flex-wrap @3xl:justify-between">
        {parts.map((part) => (
          <li key={part.id} className="flex min-w-0 items-baseline gap-2.5 text-sm">
            <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: part.fill }} />
            <div className="min-w-0">
              <p className="truncate">{part.name}</p>
              <p className="flex items-baseline gap-2 text-muted-foreground tabular-nums">
                {formatMoney(part.amount)}
                <span className="text-xs">{formatPercent(whole === 0 ? 0 : part.amount / whole)}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
