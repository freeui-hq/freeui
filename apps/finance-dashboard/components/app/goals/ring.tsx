import { Check } from "lucide-react"

import { formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"

/** How full a goal is, from 0 to 1, as a ring. */
export function Ring({ value, className }: { value: number; className?: string }) {
  const reached = value >= 1
  return (
    <div className={cn("@container relative grid aspect-square shrink-0 place-items-center", className)}>
      <svg aria-hidden viewBox="0 0 100 100" fill="none" strokeWidth={8} className="absolute inset-0 size-full -rotate-90">
        <circle cx="50" cy="50" r="46" className="stroke-muted" />
        <circle
          cx="50"
          cy="50"
          r="46"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - Math.max(0, Math.min(1, value))}
          strokeLinecap="round"
          className={cn(
            "transition-[stroke-dashoffset,stroke] duration-700 starting:[stroke-dashoffset:1]",
            EASE,
            reached ? "stroke-positive" : "stroke-primary",
            // A round end shows even where there is nothing to end.
            value <= 0 && "opacity-0"
          )}
        />
      </svg>
      <p className="flex flex-col items-center gap-[2cqi] text-[22cqi]/none font-semibold tracking-tight tabular-nums">
        {reached ? <Check aria-hidden strokeWidth={2.5} className="size-[26cqi] text-positive" /> : null}
        <span className={cn(reached && "text-[15cqi]/none")}>{formatPercent(value)}</span>
      </p>
    </div>
  )
}
