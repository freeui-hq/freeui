import { HeroShowcase } from "@/registry/freeui/blocks/hero-showcase"

/** A scrolling frame, so the window can be seen settling flat as the page scrolls. */
export default function HeroShowcaseDemo() {
  return (
    <div className="h-[760px] overflow-y-auto bg-background">
      <HeroShowcase />
      <div aria-hidden className="h-[480px]" />
    </div>
  )
}
