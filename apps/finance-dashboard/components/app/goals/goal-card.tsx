"use client"

import { Button } from "@/components/ui/button"
import { coversGoals, progressOf } from "@/lib/finance/planning"
import type { Goal } from "@/lib/finance/types"
import { formatMoney, formatPercent } from "@/lib/format"
import { useAppState } from "@/lib/store"

import { Outlook } from "./outlook"
import { Porthole } from "./porthole"

/** One goal: its porthole, what it holds of what it takes, and when it gets there. All of the card opens it. */
export function GoalCard({ goal, onOpen }: { goal: Goal; onOpen: () => void }) {
  const isCovered = coversGoals(useAppState())
  const progress = progressOf(goal)
  const reached = progress === 1
  return (
    // What every goal has is at the top and at the bottom, where two beside each other line up.
    <li id={goal.id} className="relative flex gap-5 rounded-2xl border bg-card p-5 shadow-xs transition-colors hover:border-ring/60 @2xl:gap-6">
      <Porthole value={progress} className="w-24 self-start @2xl:w-38 @5xl:w-44" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="min-w-0 font-medium text-balance">{goal.name}</h2>
          <p className="shrink-0 text-sm text-muted-foreground tabular-nums">{formatPercent(progress)}</p>
        </div>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
          <span className="text-2xl font-semibold tracking-tight">{formatMoney(goal.saved)}</span>
          <span className="text-sm text-muted-foreground">of {formatMoney(goal.target)}</span>
        </p>
        {goal.note ? <p className="mt-1 text-sm text-pretty text-muted-foreground">{goal.note}</p> : null}
        <div className="mt-2 mb-3">
          {/* Where nothing covers it, what is under it says so, and how much. */}
          {reached || goal.monthly === 0 || !isCovered ? null : (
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
          className="mt-auto self-start after:absolute after:inset-0 after:rounded-2xl"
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
