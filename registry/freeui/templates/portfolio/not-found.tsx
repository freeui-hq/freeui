import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { NotFoundScramble } from "@/registry/freeui/blocks/not-found-scramble"

const NAVIGATION = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Writing", href: "/#writing" },
  { label: "Contact", href: "/#contact" },
]

/** The not-found page for the portfolio template: same navigation and footer, scrambled 404. */
export default function NotFound() {
  return (
    <>
      <NavbarFloating
        brand={{ label: "Mara Okafor", href: "/" }}
        links={NAVIGATION}
        signIn={null}
        cta={{ label: "Get in touch", href: "/#contact" }}
      />
      <main>
        <NotFoundScramble
          description="This page is not here. The work, the writing and the way to reach me are."
          primaryAction={{ label: "See the work", href: "/#work" }}
          secondaryAction={{ label: "Get in touch", href: "/#contact" }}
          links={NAVIGATION}
        />
      </main>
      <FooterColumns brand="Mara Okafor" tagline="Product designer in Lisbon." legal="Mara Okafor. All rights reserved." />
    </>
  )
}
