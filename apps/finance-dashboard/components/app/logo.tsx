import { cn } from "@/lib/utils"

/** Halcyon's mark, in a box 16 wide and 16 tall: an H whose bar is on its way up. */
export const MARK = "M4 2.5v11M12 2.5v11M4 10l8-4"

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-8 place-items-center rounded-md bg-primary text-primary-foreground", className)}>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4.5">
        <path d={MARK} stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}
