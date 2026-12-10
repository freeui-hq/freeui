"use client"

import { Button } from "@/components/ui/button"
import { progressOf } from "@/lib/finance/planning"
import type { Goal } from "@/lib/finance/types"
import { formatMoney, formatPercent } from "@/lib/format"

import { Outlook } from "./outlook"
import { Porthole } from "./porthole"

/** One goal: its porthole, what it holds of what it takes, and when it gets there. All of the card opens it. */
export function GoalCard({ goal, onOpen }: { goal: Goal; onOpen: () => void }) {
  const progress = progressOf(goal)
  const reached = progress === 1
  return (
    <li id={goal.id} className="relative flex items-center gap-5 rounded-2xl border bg-card p-5 shadow-xs transition-colors hover:border-ring/60 @2xl:gap-6">
      <Porthole value={progress} className="w-24 self-start @2xl:w-38 @2xl:self-center @5xl:w-44" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="min-w-0 font-medium text-balance">{goal.name}</h2>
          <p className="shrink-0 text-sm text-muted-foreground tabular-nums">{formatPercent(progress)}</p>
        </div>
        {goal.note ? <p className="text-sm text-pretty text-muted-foreground">{goal.note}</p> : null}
        <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
          <span className="text-2xl font-semibold tracking-tight">{formatMoney(goal.saved)}</span>
          <span className="text-sm text-muted-foreground">of {formatMoney(goal.target)}</span>
        </p>
        <div className="mt-2">
          {reached || goal.monthly === 0 ? null : (
            <p className="text-sm text-muted-foreground">
              <span className="tabular-nums">{formatMoney(goal.monthly)}</span> a month
            </p>
          )}
          <Outlook goal={goal} className="mt-0.5" />
        </div>
        <Button
          variant="outline"
          aria-haspopup="dialog"
          onClick={onOpen}
          className="mt-3 after:absolute after:inset-0 after:rounded-2xl"
        >
          {reached ? "Open" : "Add money"}
          <span className="sr-only">
            {reached ? " " : " to "}
            {goal.name}
          </span>
        </Button>
      </div>
    </li>
  )
}
