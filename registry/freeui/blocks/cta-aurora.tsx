import { AuroraBackground } from "@/registry/freeui/ui/aurora-background"
import { Magnetic } from "@/registry/freeui/ui/magnetic"
import { ShineButton } from "@/registry/freeui/ui/shine-button"

type Action = { label: string; href: string }

export interface CtaAuroraProps {
  title?: string
  description?: string
  primaryAction?: Action
  secondaryAction?: Action | null
}

/**
 * A closing call to action on soft drifting light, with a primary button that leans toward the cursor.
 */
export function CtaAurora({
  title = "Make your next launch the calm one.",
  description = "Set up your first launch in ten minutes. Free for small teams, forever.",
  primaryAction = { label: "Start for free", href: "#" },
  secondaryAction = { label: "See how it works", href: "#" },
}: CtaAuroraProps) {
  return (
    <section className="px-6 py-24">
      <div className="relative isolate mx-auto flex max-w-5xl flex-col items-center overflow-hidden rounded-2xl border bg-background px-6 py-20 text-center sm:py-24">
        <AuroraBackground intensity={0.5} />
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h2>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">{description}</p>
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
      </div>
    </section>
  )
}
