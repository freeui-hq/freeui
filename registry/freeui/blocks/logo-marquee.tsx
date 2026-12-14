import { Marquee } from "@/registry/freeui/ui/marquee"

export type Logo = {
  name: string
  /** SVG path data drawn in a 24×24 box. Swap for real logos. */
  glyph: string
}

export interface LogoMarqueeProps {
  title?: string
  logos?: Logo[]
}

const SHAPES = [
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
  "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
  "M12 3 22 20H2L12 3Z",
  "M12 2 22 12 12 22 2 12 12 2Z",
]

// Stand-ins that say what they are, so no page ships made-up customers: pass the logos of
// customers who agreed to be named, or leave the strip out.
const PLACEHOLDERS: Logo[] = Array.from({ length: 8 }, (_, index) => ({
  name: "Customer logo",
  glyph: SHAPES[index % SHAPES.length]!,
}))

/**
 * A quiet strip of customer logos that loops forever and pauses on hover. Until you pass logos,
 * it shows placeholders that say what goes there.
 */
export function LogoMarquee({ title = "Launch teams at these companies plan with Kite", logos = PLACEHOLDERS }: LogoMarqueeProps) {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-5xl px-6">
        <p className="text-center text-sm text-muted-foreground">{title}</p>
        <Marquee pauseOnHover duration={40} gap="3.5rem" className="mt-8" aria-label="Customer logos">
          {logos.map((logo, index) => (
            <span
              key={`${logo.name}-${index}`}
              className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-6 fill-current">
                <path d={logo.glyph} fillRule="evenodd" />
              </svg>
              <span className="text-lg font-semibold tracking-tight whitespace-nowrap">{logo.name}</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  )
}
