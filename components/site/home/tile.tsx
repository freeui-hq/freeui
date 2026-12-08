import Link from "next/link"

import { cn } from "@/lib/utils"
import { SpotlightCard } from "@/registry/freeui/ui/spotlight-card"

export function Tile({
  label,
  href,
  className,
  children,
}: {
  label: string
  href: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <SpotlightCard className={cn("flex min-h-40 flex-col", className)}>
      <div className="flex flex-1 items-center justify-center p-5">{children}</div>
      <Link
        href={href}
        className="px-4 pb-3 text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground"
      >
        {label}
      </Link>
    </SpotlightCard>
  )
}
