import { BlockThumbnail } from "@/components/site/block-thumbnail"

const STACK = [
  { name: "hero-grid", title: "Hero with Grid" },
  { name: "features-bento", title: "Features Bento" },
  { name: "pricing-toggle", title: "Pricing with Toggle" },
]

/** Three real blocks stacked in a browser frame, to show that blocks add up to a page. */
export function PageOutline() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-xl shadow-black/5">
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
