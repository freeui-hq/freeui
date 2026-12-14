import { CtaPlain } from "@/registry/freeui/blocks/cta-plain"
import { FaqAccordion } from "@/registry/freeui/blocks/faq-accordion"
import { FeaturesList } from "@/registry/freeui/blocks/features-list"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroShowcase } from "@/registry/freeui/blocks/hero-showcase"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { PricingToggle } from "@/registry/freeui/blocks/pricing-toggle"

export const metadata = {
  title: "Kite: plan every launch on one timeline",
  description:
    "Kite turns a launch into a shared checklist, a timeline and a page your customers can follow. Free for small teams.",
}

const NAVIGATION = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
]

/**
 * A complete landing page for a software product, assembled from FreeUI blocks. Each section is its
 * own file in components/: change the copy through props here, or open a block to change its layout.
 * Put a screenshot of your product in Hero Showcase. There are no customers, figures or quotes yet:
 * add Customers in a Sentence or Testimonial Quote once you have real ones.
 */
export default function Page() {
  return (
    <>
      <NavbarFloating links={NAVIGATION} cta={{ label: "Start for free", href: "#pricing" }} />
      <main>
        <HeroShowcase
          align="start"
          primaryAction={{ label: "Start for free", href: "#pricing" }}
          secondaryAction={{ label: "See what it does", href: "#features" }}
        />
        <div id="features">
          <FeaturesList />
        </div>
        <div id="pricing">
          <PricingToggle />
        </div>
        <div id="faq">
          <FaqAccordion />
        </div>
        <CtaPlain
          primaryAction={{ label: "Start for free", href: "#pricing" }}
          secondaryAction={{ label: "Read the questions", href: "#faq" }}
        />
      </main>
      <FooterColumns />
    </>
  )
}
