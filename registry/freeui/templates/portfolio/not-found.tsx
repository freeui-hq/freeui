import { Schibsted_Grotesk } from "next/font/google"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroStatement } from "@/registry/freeui/blocks/hero-statement"
import { NavbarPlain } from "@/registry/freeui/blocks/navbar-plain"

/** The site's typeface. Change it here, or take it out to use your app's own. */
const sans = Schibsted_Grotesk({ subsets: ["latin"], preload: false })

const NAVIGATION = [
  { label: "Work", href: "/#work" },
  { label: "How I work", href: "/#about" },
  { label: "Writing", href: "/#writing" },
  { label: "Contact", href: "/#contact" },
]

/** The not-found page for the portfolio template: the same bar and footer, and one sentence. */
export default function NotFound() {
  return (
    <div className={`${sans.className} contents`}>
      <NavbarPlain
        brand={{ label: "Mara Okafor", href: "/" }}
        links={NAVIGATION}
        signIn={null}
        cta={{ label: "Get in touch", href: "/#contact" }}
      />
      <main>
        <HeroStatement
          statement="This page is not here. The work is."
          facts={[{ label: "Error", value: "404" }]}
          action={{ label: "See the work", href: "/#work" }}
        />
      </main>
      <FooterColumns brand="Mara Okafor" tagline="Product designer in Lisbon." legal="Mara Okafor. All rights reserved." />
    </div>
  )
}
