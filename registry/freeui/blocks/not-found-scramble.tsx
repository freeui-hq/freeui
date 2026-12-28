import { ScrambleText } from "@/registry/freeui/ui/scramble-text"
import { ShineButton } from "@/registry/freeui/ui/shine-button"

type Action = { label: string; href: string }

export interface NotFoundScrambleProps {
  /** The status code shown large. */
  code?: string
  title?: string
  description?: string
  primaryAction?: Action
  secondaryAction?: Action | null
  /** A few likely destinations. Pass an empty array to hide them. */
  links?: Action[]
  /** Makes the primary action a Shine Button, with a band of light across it on hover. Off unless it is the site's one shine. */
  shine?: boolean
}

const LINKS: Action[] = [
  { label: "Changelog", href: "#" },
  { label: "Help center", href: "#" },
  { label: "System status", href: "#" },
  { label: "Contact support", href: "#" },
]

/**
 * A not-found page: the status code shuffles through digits before it settles, with a short
 * explanation, a way home and a few likely destinations.
 */
export function NotFoundScramble({
  code = "404",
  title = "We couldn't find that page",
  description = "The link may be out of date, or the page moved during a launch. These are good places to pick up from.",
  primaryAction = { label: "Back to home", href: "/" },
  secondaryAction = { label: "Search the docs", href: "#" },
  links = LINKS,
  shine = false,
}: NotFoundScrambleProps) {
  return (
    <section className="flex min-h-[80vh] items-center justify-center px-6 py-24">
      <div className="flex max-w-xl flex-col items-center text-center">
        <ScrambleText
          as="p"
          trigger="mount"
          delay={0.4}
          speed={140}
          glyphs="0123456789"
          className="text-[clamp(6rem,22vw,10rem)] leading-none font-medium tracking-[-0.035em]er tabular-nums"
        >
          {code}
        </ScrambleText>
        <h1 className="mt-6 text-2xl font-medium tracking-[-0.035em] text-balance sm:text-3xl">{title}</h1>
        <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {shine ? (
            <ShineButton className="h-11 px-6" render={<a href={primaryAction.href} />}>{primaryAction.label}</ShineButton>
          ) : (
            <a
              href={primaryAction.href}
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-6 text-sm font-medium whitespace-nowrap text-primary-foreground  transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {primaryAction.label}
            </a>
          )}
          {secondaryAction ? (
            <a
              href={secondaryAction.href}
              className="inline-flex h-11 items-center rounded-full border bg-background px-6 text-sm font-medium shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {secondaryAction.label}
            </a>
          ) : null}
        </div>

        {links.length > 0 ? (
          <nav aria-label="Popular pages" className="mt-12 border-t pt-6">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm pointer-coarse:gap-y-6">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    // On a touch screen there are 44px to press, past the edges of what is seen.
                    className="relative rounded-sm text-muted-foreground underline-offset-4 transition-colors outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-3.25"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </section>
  )
}
