import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react"

import { formatFineChange, formatSigned } from "@/lib/format"
import { cn } from "@/lib/utils"

/** How far a price or a holding moved, as a percentage and, when given, in money. */
export function Moved({ percent, amount, className }: { percent: number; amount?: number; className?: string }) {
  const change = formatFineChange(percent)
  // Read off what is shown, so a move that rounds to nothing reads as none.
  const direction = change.startsWith("+") ? "up" : change.startsWith("−") ? "down" : "flat"
  const Arrow = { up: ArrowUp, down: ArrowDown, flat: ArrowRight }[direction]
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-0.5 font-medium whitespace-nowrap tabular-nums",
        { up: "text-positive", down: "text-destructive", flat: "text-muted-foreground" }[direction],
        className
      )}
    >
      <Arrow aria-hidden className="size-3.5 shrink-0 self-center" strokeWidth={2.25} />
      {amount === undefined ? change : `${formatSigned(amount)} (${change})`}
    </span>
  )
}
