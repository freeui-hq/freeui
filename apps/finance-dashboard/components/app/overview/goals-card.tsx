"use client"

import { Panel } from "@/components/app/panel"
import { ViewAll } from "@/components/app/view-all"
import { goalOutlook } from "@/lib/finance/goals"
import { formatDate, formatPercent, formatWhole } from "@/lib/format"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"

/** How far each savings goal has come. */
export function GoalsCard({ className }: { className?: string }) {
  const today = useStore("today")
  const goals = useStore("goals")
  return (
    <Panel title="Savings goals" actions={<ViewAll href="/goals" what="goals" />} className={className}>
      {goals.length ? (
        <ul className="grid grid-cols-1 gap-5 @2xl:grid-cols-2 @2xl:gap-x-8">
          {goals.slice(0, 4).map((goal) => {
            const progress = goal.target === 0 ? 1 : Math.min(1, goal.saved / goal.target)
            const { reachedBy, onTrack } = goalOutlook(goal, today)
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
                  <span className={cn(!onTrack && "font-medium text-warm")}>
                    {progress === 1
                      ? "Reached"
                      : reachedBy
                        ? `${onTrack ? "By" : "Late:"} ${formatDate(reachedBy, "monthYear")}`
                        : "Nothing set aside"}
                  </span>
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
