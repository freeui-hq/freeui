import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** What a page says while there is nothing on it: what will be there, and the one thing to do next. */
export function Empty({
  icon: Icon,
  title,
  action,
  className,
  children,
}: {
  /** The page's own, as it is in the sidebar. */
  icon: LucideIcon
  title: string
  action: React.ReactNode
  className?: string
  /** What will be there. */
  children: React.ReactNode
}) {
  const id = React.useId()
  return (
    <section
      aria-labelledby={id}
      className={cn("flex flex-col items-center justify-center rounded-2xl border bg-card px-5 py-14 text-center shadow-xs", className)}
    >
      <span aria-hidden className="grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
        <Icon strokeWidth={1.75} className="size-6" />
      </span>
      <h2 id={id} className="mt-5 text-lg font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-pretty text-muted-foreground">{children}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div>
    </section>
  )
}
