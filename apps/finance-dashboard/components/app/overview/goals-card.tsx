"use client"

import { Panel } from "@/components/app/panel"
import { ViewAll } from "@/components/app/view-all"
import { goalOutlook, goalTotals } from "@/lib/finance/goals"
import { formatMoney, formatPercent, formatWhole, outlookIn } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

/** How far each savings goal has come. */
export function GoalsCard({ className }: { className?: string }) {
  const state = useAppState()
  const { goals, today } = state
  const { unassigned } = goalTotals(state)
  return (
    <Panel
      title="Savings goals"
      // Money moved out of savings can leave them with more than there is.
      description={
        goals.length > 0 && unassigned < 0 ? (
          <span className="text-warm">
            They hold <span className="tabular-nums">{formatMoney(-unassigned)}</span> more than there is in savings.
          </span>
        ) : undefined
      }
      actions={<ViewAll href="/goals" what="goals" />}
      className={className}
    >
      {goals.length ? (
        <ul className="grid grid-cols-1 gap-5 @2xl:grid-cols-2 @2xl:gap-x-8">
          {goals.slice(0, 4).map((goal) => {
            const progress = goal.target === 0 ? 1 : Math.min(1, goal.saved / goal.target)
            const { onTrack } = goalOutlook(goal, today)
            return (
              <li key={goal.id}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <p className="min-w-0 truncate font-medium">{goal.name}</p>
                  <p className="shrink-0 text-muted-foreground tabular-nums">{formatPercent(progress)}</p>
                </div>
                <div
                  role="meter"
                  aria-label={goal.name}
                  aria-valuemin={0}
                  aria-valuemax={goal.target}
                  aria-valuenow={Math.min(goal.saved, goal.target)}
                  aria-valuetext={`${formatWhole(goal.saved)} of ${formatWhole(goal.target)} saved`}
                  className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                >
                  <div className="h-full rounded-full bg-chart-3" style={{ width: `${progress * 100}%` }} />
                </div>
                <p className="mt-1.5 flex justify-between gap-3 text-xs text-muted-foreground tabular-nums">
                  <span>
                    {formatWhole(goal.saved)} of {formatWhole(goal.target)}
                  </span>
                  <span className={cn("text-end", !onTrack && "font-medium text-warm")}>{outlookIn(goal, today)}</span>
                </p>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No goals yet. A goal sets part of your savings aside for something.</p>
      )}
    </Panel>
  )
}
