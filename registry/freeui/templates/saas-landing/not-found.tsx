import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { NotFoundScramble } from "@/registry/freeui/blocks/not-found-scramble"

const NAVIGATION = [
  { label: "Features", href: "/#features" },
  { label: "Customers", href: "/#customers" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
]

/** The not-found page for the SaaS landing template: same navigation and footer, scrambled 404. */
export default function NotFound() {
  return (
    <>
      <NavbarFloating links={NAVIGATION} cta={{ label: "Start for free", href: "/#pricing" }} />
      <main>
        <NotFoundScramble />
      </main>
      <FooterColumns />
    </>
  )
}
