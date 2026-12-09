import { GridBackground } from "@/registry/freeui/ui/grid-background"
import { ShineButton } from "@/registry/freeui/ui/shine-button"
import { TextReveal } from "@/registry/freeui/ui/text-reveal"

type Action = { label: string; href: string }

export interface HeroGridProps {
  announcement?: Action & { badge?: string }
  title?: string
  description?: string
  primaryAction?: Action
  secondaryAction?: Action
  /** Short line of social proof under the actions. Pass null to hide it. */
  proof?: string | null
}

const AVATARS = [
  { initials: "AM", image: "/images/people/amara-mensah.webp", tint: "oklch(from var(--primary) calc(l + 0.25) calc(c * 0.4) h)" },
  { initials: "JT", image: "/images/people/jonas-tamm.webp", tint: "oklch(from var(--primary) calc(l + 0.22) calc(c * 0.4) calc(h + 60))" },
  { initials: "RS", image: "/images/people/rhea-sato.webp", tint: "oklch(from var(--primary) calc(l + 0.24) calc(c * 0.4) calc(h - 60))" },
  { initials: "KL", image: "/images/people/kofi-larbi.webp", tint: "oklch(from var(--primary) calc(l + 0.2) calc(c * 0.4) calc(h + 120))" },
]

/**
 * A centred hero on a fading grid: announcement pill, a headline that reveals word by word,
 * one primary and one secondary action, and a line of social proof.
 */
export function HeroGrid({
  announcement = { badge: "New", label: "Launch checklists are here", href: "#" },
  title = "Plan every launch in one calm place.",
  description = "Kite turns a launch into a shared checklist, a timeline and a page your customers can follow. No spreadsheets, no status meetings.",
  primaryAction = { label: "Start for free", href: "#" },
  secondaryAction = { label: "Book a demo", href: "#" },
  proof = "Used by 2,000+ product teams",
}: HeroGridProps) {
  return (
    <section className="relative isolate overflow-hidden">
      <GridBackground fade="top" size={48} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(50%_60%_at_50%_0%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent)]"
      />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 pt-24 pb-24 text-center sm:pt-32">
        {announcement ? (
          <a
            href={announcement.href}
            className="group inline-flex items-center gap-2 rounded-full border bg-background/80 py-1 pr-3 pl-1 text-sm shadow-xs backdrop-blur transition-colors hover:bg-muted"
          >
            {announcement.badge ? (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                {announcement.badge}
              </span>
            ) : null}
            <span className="text-muted-foreground transition-colors group-hover:text-foreground">
              {announcement.label}
            </span>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
            >
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
          </a>
        ) : null}

        <TextReveal
          as="h1"
          trigger="mount"
          delay={0.1}
          className="mt-8 text-4xl font-semibold tracking-tight text-balance sm:text-6xl"
        >
          {title}
        </TextReveal>

        <p className="mt-6 max-w-xl text-lg text-pretty text-muted-foreground">{description}</p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <ShineButton asChild className="h-11 px-6">
            <a href={primaryAction.href}>{primaryAction.label}</a>
          </ShineButton>
          <a
            href={secondaryAction.href}
            className="inline-flex h-11 items-center rounded-full border bg-background px-6 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {secondaryAction.label}
          </a>
        </div>

        {proof ? (
          <div className="mt-12 flex items-center gap-3 text-sm text-muted-foreground">
            <div className="flex -space-x-2" aria-hidden>
              {AVATARS.map((avatar) => (
                <span
                  key={avatar.initials}
                  className="relative grid size-8 place-items-center overflow-hidden rounded-full text-xs font-semibold text-foreground ring-2 ring-background"
                  style={{ background: avatar.tint }}
                >
                  {avatar.initials}
                  <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${avatar.image}")` }} />
                </span>
              ))}
            </div>
            {proof}
          </div>
        ) : null}
      </div>
    </section>
  )
}
