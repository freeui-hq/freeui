import { Check, Clock, Sunrise } from "lucide-react"

import { Amount } from "@/components/app/amount"
import { monthOf } from "@/lib/finance/dates"
import { goalOutlook } from "@/lib/finance/goals"
import { coversGoals, monthsBetween } from "@/lib/finance/planning"
import type { Goal } from "@/lib/finance/types"
import { formatDate, formatMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

/** When a goal is reached at what it sets aside, whether that is in time, and what a month it takes when it is not. */
export function Outlook({ goal, className }: { goal: Goal; className?: string }) {
  const state = useAppState()
  const { today, goals } = state
  const { left, reachedBy, isFar, onTrack, needed } = goalOutlook(goal, today)
  const late = reachedBy && goal.by ? monthsBetween(goal.by, reachedBy) : 0
  // With this one among the others, which may be one that is still being made.
  const isCovered = coversGoals({ ...state, goals: [...goals.filter(({ id }) => id !== goal.id), goal] })

  const [Icon, tone, words] =
    left === 0
      ? [Sunrise, "text-positive", "Reached"]
      : !reachedBy
        ? [Clock, "text-muted-foreground", isFar ? "More than a hundred years away" : "Nothing set aside each month yet"]
        : late > 0
          ? [Clock, "text-warm", `There by ${formatDate(reachedBy, "monthYear")}, ${late === 1 ? "a month" : `${late} months`} late`]
          : [
              isCovered ? Check : Clock,
              isCovered ? "text-positive" : "text-muted-foreground",
              `There by ${formatDate(reachedBy, "monthYear")}${goal.by ? ", in time" : ""}`,
            ]

  return (
    <div className={cn("text-sm", className)}>
      <p className={cn("flex items-start gap-1.5 font-medium text-pretty", tone)}>
        <Icon aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
        <span>
          {words}
          {reachedBy && left > 0 && !isCovered ? (
            <>
              , if you put in <Amount>{formatMoney(goal.monthly)}</Amount> a month
            </>
          ) : null}
        </span>
      </p>
      {goal.by && !onTrack ? (
        <p className="ms-5.5 text-pretty text-muted-foreground">
          <span className="tabular-nums">{formatMoney(needed)}</span> a month would make it by{" "}
          {formatDate(goal.by, monthsBetween(monthOf(today), goal.by) < 12 ? "month" : "monthYear")}
        </p>
      ) : null}
    </div>
  )
}
