import { cents } from "@/lib/finance/money"
import { formatMoney } from "@/lib/format"
import { cn } from "@/lib/utils"

/** What a limit has left, or how far past it things went, in words. */
export function Remaining({ spent, limit }: { spent: number; limit: number | undefined }) {
  if (limit === undefined) return <span className="text-muted-foreground">No limit yet</span>
  const left = cents(limit - spent)
  if (left === 0) return <span className="text-muted-foreground">Nothing left</span>
  return (
    <span className={cn(left < 0 && "font-medium text-warm")}>
      <span className="font-medium tabular-nums">{formatMoney(Math.abs(left))}</span> {left < 0 ? "over" : "left"}
    </span>
  )
}
