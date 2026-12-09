import { FooterColumns, type FooterColumn } from "@/registry/freeui/blocks/footer-columns"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { NotFoundScramble } from "@/registry/freeui/blocks/not-found-scramble"
import { DitherBackground } from "@/registry/freeui/ui/dither-background"

const NAVIGATION = [
  { label: "Speakers", href: "/#speakers" },
  { label: "Schedule", href: "/#schedule" },
  { label: "Tickets", href: "/#tickets" },
  { label: "FAQ", href: "/#faq" },
]

const FOOTER: FooterColumn[] = [
  { title: "Summit", links: NAVIGATION },
  {
    title: "Visit",
    links: [
      { label: "Venue and travel", href: "/#faq" },
      { label: "Accessibility", href: "/#faq" },
      { label: "Code of conduct", href: "#" },
    ],
  },
  {
    title: "Kite",
    links: [
      { label: "About Kite", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Contact", href: "mailto:summit@example.com" },
    ],
  },
]

/** The not-found page for the event template: the same navigation, field and footer as the home page. */
export default function NotFound() {
  return (
    <>
      <NavbarFloating
        brand={{ label: "Kite Launch Summit", href: "/" }}
        links={NAVIGATION}
        signIn={null}
        cta={{ label: "Get tickets", href: "/#tickets" }}
      />
      <main>
        <DitherBackground className="border-b">
          {/* The background colour under the text, so the dots show around the words, not behind them. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_540px_52%_at_50%_55%,var(--background)_55%,transparent),linear-gradient(to_bottom,var(--background),transparent_40%)]"
          />
          <NotFoundScramble
            title="This page is not on the schedule"
            description="The link may be old, or the page has moved. The speakers, the schedule and the tickets are all on the home page."
            primaryAction={{ label: "Back to the summit", href: "/" }}
            secondaryAction={{ label: "See the schedule", href: "/#schedule" }}
            links={NAVIGATION}
          />
        </DitherBackground>
      </main>
      <FooterColumns
        brand="Kite Launch Summit"
        tagline="Two days on planning launches that land. May 13 and 14, 2027, at the Ropeworks in Wrenhaven."
        columns={FOOTER}
      />
    </>
  )
}
