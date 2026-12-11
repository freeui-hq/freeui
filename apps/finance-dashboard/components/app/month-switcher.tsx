"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { addMonths } from "@/lib/finance/dates"
import { thisMonth } from "@/lib/finance/spending"
import { formatDate } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

/** The month a page shows, a step to the ones on either side, and the way back to this one. */
export function MonthSwitcher({
  month,
  first,
  last,
  onChange,
  named = true,
}: {
  month: string
  /** The earliest and the latest month there is something to show for. */
  first: string
  last: string
  onChange: (month: string) => void
  /** Whether it says which month it is. Pass false where a title beside it does. */
  named?: boolean
}) {
  const state = useAppState()
  const steps = React.useRef<HTMLDivElement>(null)

  const step = (by: -1 | 1) => {
    const to = addMonths(month, by)
    const end = to < first || to > last
    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${by < 0 ? "Previous" : "Next"} month${end ? "" : `, ${formatDate(to, "monthYear")}`}`}
        // At either end it stays focusable, so the keyboard does not lose its place.
        disabled={end}
        focusableWhenDisabled
        onClick={() => onChange(to)}
        className="data-disabled:opacity-35 pointer-coarse:w-11"
      >
        {by < 0 ? <ChevronLeft /> : <ChevronRight />}
      </Button>
    )
  }

  return (
    // The way back comes and goes without moving the steps from under a finger: it is before them, at the
    // end of a header. On a phone they have a row of their own, as wide as the page, and it comes after
    // the header's other actions.
    <div role="group" aria-label="Month" className={cn("flex items-center gap-1.5", named && "max-sm:contents")}>
      {month === thisMonth(state) ? null : (
        <Button
          variant="ghost"
          className={cn("text-muted-foreground", named && "max-sm:order-last")}
          onClick={() => {
            onChange(thisMonth(state))
            // This button goes away, so focus moves to the one beside it.
            steps.current?.querySelector("button")?.focus()
          }}
        >
          This month
        </Button>
      )}
      <div
        ref={steps}
        className={cn("flex items-center rounded-lg border bg-card p-px dark:bg-input/30", named && "max-sm:w-[100cqi]")}
      >
        {step(-1)}
        {named ? (
          <p aria-live="polite" className="w-32 text-center text-sm font-medium max-sm:flex-1">
            {formatDate(month, "monthYear")}
          </p>
        ) : null}
        {step(1)}
      </div>
    </div>
  )
}
