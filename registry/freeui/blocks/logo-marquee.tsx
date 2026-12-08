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

const LOGOS: Logo[] = [
  { name: "Fernhill", glyph: "M12 2.5c5.5 2.2 8.5 6.3 8.5 11a8.5 8.5 0 0 1-17 0c0-4.7 3-8.8 8.5-11Zm-.75 5h1.5v13h-1.5v-13Z" },
  { name: "Northpeak", glyph: "M2 20 9.5 6.5l4 6.5 2.5-3.5L22 20H2Z" },
  { name: "Lumio", glyph: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" },
  { name: "Kestrel", glyph: "M2.5 13 12 4l9.5 9-9.5-3-9.5 3Zm4 4L12 12l5.5 5L12 15l-5.5 2Z" },
  { name: "Brightline", glyph: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM2 11h20v2H2v-2Z" },
  { name: "Monolith", glyph: "M8 2h8v20H8V2Zm3 4h2v12h-2V6Z" },
  { name: "Parallax", glyph: "M7 4h9l-3 16H4L7 4Zm7 0h7l-3 16h-3" },
  { name: "Tidewater", glyph: "M2 9c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.3 5-1v4c-1.5-.3-2.5 0-5 1s-5 2-7.5 0-5-2-7.5 0V9Zm0 7c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.3 5-1v3c-1.5-.3-2.5 0-5 1s-5 2-7.5 0-5-2-7.5 0v-3Z" },
]

/**
 * A quiet strip of customer logos that loops forever and pauses on hover.
 */
export function LogoMarquee({ title = "Launch teams at these companies plan with Kite", logos = LOGOS }: LogoMarqueeProps) {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-5xl px-6">
        <p className="text-center text-sm text-muted-foreground">{title}</p>
        <Marquee pauseOnHover duration={40} gap="3.5rem" className="mt-8" aria-label="Customer logos">
          {logos.map((logo) => (
            <span
              key={logo.name}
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
