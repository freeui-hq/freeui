import { cn } from "@/lib/utils"

/** A thin bar, filled as far as a fraction says. Decoration: the figures are written beside it. */
export function Bar({ value, color = "var(--chart-1)", className }: { value: number; color?: string; className?: string }) {
  return (
    <span aria-hidden className={cn("block h-1.5 overflow-hidden rounded-full bg-muted", className)}>
      <span className="block h-full rounded-full" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }} />
    </span>
  )
}
