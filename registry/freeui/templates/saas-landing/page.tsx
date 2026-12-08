import { CtaAurora } from "@/registry/freeui/blocks/cta-aurora"
import { FaqAccordion } from "@/registry/freeui/blocks/faq-accordion"
import { FeaturesBento } from "@/registry/freeui/blocks/features-bento"
import { FooterColumns } from "@/registry/freeui/blocks/footer-columns"
import { HeroShowcase } from "@/registry/freeui/blocks/hero-showcase"
import { LogoMarquee } from "@/registry/freeui/blocks/logo-marquee"
import { NavbarFloating } from "@/registry/freeui/blocks/navbar-floating"
import { PricingToggle } from "@/registry/freeui/blocks/pricing-toggle"
import { StatsTicker } from "@/registry/freeui/blocks/stats-ticker"
import { TestimonialsWall } from "@/registry/freeui/blocks/testimonials-wall"

export const metadata = {
  title: "Kite: plan every launch in one calm place",
  description:
    "Kite turns a launch into a shared checklist, a timeline and a page your customers can follow. Free for small teams.",
}

const NAVIGATION = [
  { label: "Features", href: "#features" },
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
]

/**
 * A complete landing page for a software product, assembled from FreeUI blocks. Each section
 * is its own file in components/: change the copy through props here, or open a block to
 * change its layout.
 */
export default function Page() {
  return (
    <>
      <NavbarFloating links={NAVIGATION} cta={{ label: "Start for free", href: "#pricing" }} />
      <main>
        <HeroShowcase primaryAction={{ label: "Start for free", href: "#pricing" }} />
        <LogoMarquee />
        <div id="features" className="scroll-mt-20">
          <FeaturesBento />
        </div>
        <StatsTicker />
        <div id="customers" className="scroll-mt-20">
          <TestimonialsWall />
        </div>
        <div id="pricing" className="scroll-mt-20">
          <PricingToggle />
        </div>
        <div id="faq" className="scroll-mt-20">
          <FaqAccordion />
        </div>
        <CtaAurora primaryAction={{ label: "Start for free", href: "#pricing" }} />
      </main>
      <FooterColumns />
    </>
  )
}
