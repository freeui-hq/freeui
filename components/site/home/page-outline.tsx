import { BlockThumbnail } from "@/components/site/block-thumbnail"

// Three of the blocks the SaaS Landing Page template is made of; the link under this section opens it.
const STACK = [
  { name: "hero-showcase", title: "Hero with Product Showcase" },
  { name: "features-list", title: "Features List" },
  { name: "pricing-toggle", title: "Pricing with Toggle" },
]

/** Three real blocks stacked in a browser frame, to show that blocks add up to a page. */
export function PageOutline() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex h-10 items-center gap-1.5 border-b px-4" aria-hidden>
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
      </div>
      <div className="relative max-h-128 overflow-hidden">
        {STACK.map((block) => (
          <div key={block.name} className="border-b last:border-b-0">
            <BlockThumbnail name={block.name} title={block.title} />
          </div>
        ))}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-card to-transparent"
        />
      </div>
    </div>
  )
}
