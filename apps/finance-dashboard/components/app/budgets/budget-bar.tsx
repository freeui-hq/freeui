import { cn } from "@/lib/utils"

const MOTION = "transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"

/** What was spent of a limit. Past it, the bar is all that was spent, and what went over is in orange. Without one it is empty. */
export function BudgetBar({ spent, limit = Infinity, className }: { spent: number; limit?: number | undefined; className?: string }) {
  const over = spent > limit
  const within = over ? (limit / spent) * 100 : limit > 0 ? (Math.max(0, spent) / limit) * 100 : 0
  return (
    <span aria-hidden className={cn("relative block h-2 overflow-hidden rounded-full bg-muted", className)}>
      <span
        className={cn("absolute inset-y-0 start-0 bg-primary", MOTION, over || "rounded-full")}
        style={{ width: `${within}%` }}
      />
      <span
        className={cn("absolute inset-y-0 end-0 bg-warm", MOTION, over && "min-w-2 border-s-2 border-card")}
        style={{ width: over ? `${100 - within}%` : "0%" }}
      />
    </span>
  )
}
