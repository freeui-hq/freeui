import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { NotFoundScramble } from "@/registry/freeui/blocks/not-found-scramble"

const NAVIGATION = [
  { label: "How it works", href: "/#how" },
  { label: "Customers", href: "/#customers" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
]

/** The not-found page for the AI product template: same navigation and footer, scrambled 404. */
export default function NotFound() {
  return (
    <>
      <NavbarFloating
        brand={{ label: "Kite Assistant", href: "/" }}
        links={NAVIGATION}
        cta={{ label: "Try it free", href: "/#pricing" }}
      />
      <main>
        <NotFoundScramble
          description="This page is not here. The assistant can write a launch plan, but not this address."
          primaryAction={{ label: "Back to the assistant", href: "/" }}
          secondaryAction={{ label: "See pricing", href: "/#pricing" }}
          links={NAVIGATION}
        />
      </main>
      <FooterColumns tagline="Launch plans, written from one sentence and run by your team." />
    </>
  )
}
