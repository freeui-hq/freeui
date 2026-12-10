import { cn } from "@/lib/utils"

/** Halcyon's mark: the sun going down on calm water. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-8 place-items-center rounded-lg bg-sea text-sea-foreground", className)}>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-5">
        <path d="M4.25 9.25a3.75 3.75 0 0 1 7.5 0Z" className="fill-[oklch(0.79_0.15_62)]" />
        <path
          d="M2 12.25c1.5 0 1.5-1.25 3-1.25s1.5 1.25 3 1.25 1.5-1.25 3-1.25 1.5 1.25 3 1.25"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
