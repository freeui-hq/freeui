import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

type Action = { label: string; href: string }

/** One of several actions that matter as much as each other, such as two app stores. */
export type CtaPlainAction = Action & {
  /** A small line above the label, such as "Download for iOS" over "App Store". */
  hint?: string
  /** An icon before the text, about 24px square. */
  icon?: ReactNode
}

export interface CtaPlainProps extends Omit<ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  primaryAction?: Action
  secondaryAction?: Action | null
  /** Buttons of the same size and weight, in place of primaryAction and secondaryAction. */
  actions?: CtaPlainAction[]
}

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/**
 * A closing call to action with nothing behind it: a ruled line, the heading and a sentence on the
 * left, the buttons on the right, and the page's own background all round.
 */
export function CtaPlain({
  title = "Plan your next launch in Kite",
  description = "Free for teams of up to five, with no card to enter. Most teams have their first launch on a timeline within ten minutes.",
  primaryAction = { label: "Start for free", href: "#" },
  secondaryAction = { label: "See how it works", href: "#" },
  actions,
  className,
  ...props
}: CtaPlainProps) {
  return (
    <section data-slot="cta-plain" className={cn("py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-10 border-t pt-10 sm:pt-12 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-5xl">{title}</h2>
            {description ? (
              <p className="mt-4 max-w-xl text-lg text-pretty text-muted-foreground">{description}</p>
            ) : null}
          </div>

          {actions?.length ? (
            <EqualActions actions={actions} />
          ) : (
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <a
                href={primaryAction.href}
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-6 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90",
                  focusRing
                )}
              >
                {primaryAction.label}
              </a>
              {secondaryAction ? (
                <a
                  href={secondaryAction.href}
                  className={cn(
                    "inline-flex h-11 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline",
                    focusRing
                  )}
                >
                  {secondaryAction.label}
                </a>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/** Buttons as wide and as tall as each other: side by side, and stacked on phones. */
function EqualActions({ actions }: { actions: CtaPlainAction[] }) {
  const tall = actions.some((action) => action.hint)
  return (
    <div className="grid w-full max-w-72 shrink-0 gap-3 sm:w-auto sm:max-w-none sm:auto-cols-fr sm:grid-flow-col">
      {actions.map((action) => (
        <a
          key={`${action.hint ?? ""}${action.label}`}
          href={action.href}
          className={cn(
            "flex items-center gap-3 rounded-full border bg-background text-sm font-medium transition-colors hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50",
            tall ? "h-14 rounded-2xl px-5 sm:min-w-44" : "h-11 justify-center px-6",
            focusRing
          )}
        >
          {action.icon ? (
            <span aria-hidden className="grid shrink-0 place-items-center [&_svg]:size-6">
              {action.icon}
            </span>
          ) : null}
          <span className="flex flex-col text-start">
            {action.hint ? <span className="text-xs leading-tight text-muted-foreground">{action.hint}</span> : null}
            <span className={action.hint ? "text-base leading-tight font-semibold" : undefined}>{action.label}</span>
          </span>
        </a>
      ))}
    </div>
  )
}
