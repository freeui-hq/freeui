import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import { AuroraBackground } from "@/registry/freeui/ui/aurora-background"
import { Magnetic } from "@/registry/freeui/ui/magnetic"
import { ShineButton } from "@/registry/freeui/ui/shine-button"

type Action = { label: string; href: string }

/** One of several actions that matter as much as each other. */
export type CtaAction = Action & {
  /** A small line above the label, such as "Download for iOS" over "App Store". */
  hint?: string
  /** An icon before the text, about 24px square. */
  icon?: ReactNode
}

export interface CtaAuroraProps {
  title?: string
  description?: string
  primaryAction?: Action
  secondaryAction?: Action | null
  /** Buttons of the same size and weight, for ways to the same thing, such as two app stores. They take the place of primaryAction and secondaryAction. */
  actions?: CtaAction[]
  /** The drifting light behind it. false leaves a plain panel, for a page whose one decorative background is elsewhere, or that has none. */
  aurora?: boolean
}

/** Buttons as wide and as tall as each other: side by side, and stacked on phones. */
function EqualActions({ actions }: { actions: CtaAction[] }) {
  const tall = actions.some((action) => action.hint)
  return (
    <div className="mt-10 grid w-full max-w-72 gap-3 sm:w-auto sm:max-w-none sm:auto-cols-fr sm:grid-flow-col">
      {actions.map((action) => (
        <Magnetic key={`${action.hint ?? ""}${action.label}`} strength={0.2} className="block">
          <ShineButton
            asChild
            className={cn("flex w-full", tall ? "h-14 justify-start gap-3 rounded-2xl px-5 sm:min-w-44" : "h-11 px-6")}
          >
            <a href={action.href}>
              {action.icon ? (
                <span aria-hidden className="grid shrink-0 place-items-center [&_svg]:size-6">
                  {action.icon}
                </span>
              ) : null}
              <span className={cn("flex flex-col", tall && "text-start")}>
                {action.hint ? <span className="text-xs leading-tight">{action.hint}</span> : null}
                <span className={action.hint ? "text-base leading-tight font-semibold" : undefined}>{action.label}</span>
              </span>
            </a>
          </ShineButton>
        </Magnetic>
      ))}
    </div>
  )
}

/**
 * A closing call to action on soft drifting light, or on a plain panel, with a primary button that
 * leans toward the cursor.
 */
export function CtaAurora({
  title = "Make your next launch the calm one.",
  description = "Set up your first launch in ten minutes. Free for small teams, forever.",
  primaryAction = { label: "Start for free", href: "#" },
  secondaryAction = { label: "See how it works", href: "#" },
  actions,
  aurora = true,
}: CtaAuroraProps) {
  return (
    <section className="px-6 py-24">
      <div
        className={cn(
          "relative isolate mx-auto flex max-w-5xl flex-col items-center overflow-hidden rounded-2xl border px-6 py-20 text-center sm:py-24",
          aurora ? "bg-background" : "bg-muted/50"
        )}
      >
        {aurora ? <AuroraBackground intensity={0.5} /> : null}
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h2>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">{description}</p>
        {actions?.length ? (
          <EqualActions actions={actions} />
        ) : (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Magnetic strength={0.25}>
              <ShineButton asChild className="h-11 px-6">
                <a href={primaryAction.href}>{primaryAction.label}</a>
              </ShineButton>
            </Magnetic>
            {secondaryAction ? (
              <a
                href={secondaryAction.href}
                className="inline-flex h-11 items-center rounded-full px-5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {secondaryAction.label}
              </a>
            ) : null}
          </div>
        )}
      </div>
    </section>
  )
}
