import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react"

import { formatChange } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * How much something rose or fell, as a percentage. The arrow and the sign carry the direction, and
 * colour says whether that is good news: `goodWhen` is "down" for spending and debt.
 */
export function Change({
  value,
  goodWhen = "up",
  className,
}: {
  /** A fraction: 0.014 is up 1.4%. */
  value: number
  goodWhen?: "up" | "down"
  className?: string
}) {
  // Judged on what is shown, so a change that rounds to nothing reads as none.
  const shown = Math.round(value * 1000)
  const good = goodWhen === "up" ? shown > 0 : shown < 0
  const Arrow = shown === 0 ? ArrowRight : shown > 0 ? ArrowUp : ArrowDown
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium whitespace-nowrap tabular-nums",
        shown === 0 ? "text-muted-foreground" : good ? "text-positive" : "text-destructive",
        className
      )}
    >
      <Arrow aria-hidden className="size-3.5" strokeWidth={2.25} />
      {formatChange(value)}
    </span>
  )
}
