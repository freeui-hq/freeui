import { Bricolage_Grotesque } from "next/font/google"
import { FooterColumns, type FooterColumn } from "@/registry/freeui/blocks/footer-columns"
import { HeroStatement } from "@/registry/freeui/blocks/hero-statement"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"

/** The site's typeface. Change it here, or take it out to use your app's own. */
const sans = Bricolage_Grotesque({ subsets: ["latin"], preload: false })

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

/** The not-found page for the event template: the same navigation and footer, and one sentence as large as the name. */
export default function NotFound() {
  return (
    <div className={`${sans.className} contents`}>
      <NavbarFloating
        brand={{ label: "Kite Launch Summit", href: "/" }}
        links={NAVIGATION}
        signIn={null}
        cta={{ label: "Get tickets", href: "/#tickets" }}
      />
      <main>
        <HeroStatement
          statement="This page is not on the schedule."
          facts={[
            { label: "Error", value: "404" },
            { label: "Everything else", value: "On the home page" },
          ]}
          action={{ label: "Back to the summit", href: "/" }}
          light={false}
        />
      </main>
      <FooterColumns
        brand="Kite Launch Summit"
        tagline="Two days on planning launches that land. May 13 and 14, 2027, at the Ropeworks in Wrenhaven."
        columns={FOOTER}
      />
    </div>
  )
}
