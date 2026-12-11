import * as React from "react"

import { cn } from "@/lib/utils"

export interface PanelProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: React.ReactNode
  /** Line under the title. */
  description?: React.ReactNode
  /** Controls at the end of the header, such as a link to the page that holds all of it. */
  actions?: React.ReactNode
}

/** The app's card, drawn as FreeUI's dashboard blocks draw theirs, so the two sit side by side. */
export function Panel({ title, description, actions, className, children, ...props }: PanelProps) {
  const id = React.useId()
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "@container flex min-w-0 flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-xs",
        className
      )}
      {...props}
    >
      {/* The title's line is 2rem tall, whatever is at its end, so that panels beside each other line up. */}
      <div className={cn("flex gap-4", !description && "-mb-1")}>
        <div className="min-w-0 flex-1">
          <h2 id={id} className="py-1.5 text-sm font-medium">
            {title}
          </h2>
          {description ? <p className="text-sm text-pretty text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex h-8 shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  )
}
