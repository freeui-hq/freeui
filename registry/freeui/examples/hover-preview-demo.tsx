import { HoverPreview } from "@/registry/freeui/ui/hover-preview"

const stories = [
  {
    title: "How Fernhill shipped in six weeks",
    meta: "Case study",
    href: "#fernhill",
    image: "/images/covers/ferns.webp",
  },
  {
    title: "Planning a launch around a holiday",
    meta: "Guide",
    href: "#holiday-launch",
    image: "/images/covers/snowy-ridge.webp",
  },
  {
    title: "The checklist we use for every beta",
    meta: "Template",
    href: "#beta-checklist",
    image: "/images/covers/index-cards.webp",
  },
  {
    title: "What changed in Kite this autumn",
    meta: "Changelog",
    href: "#autumn-changes",
    image: "/images/covers/kite-fabric.webp",
  },
]

export default function HoverPreviewDemo() {
  return (
    <div className="w-full max-w-lg">
      <p className="text-muted-foreground px-2 text-sm font-medium">From the Kite journal</p>
      <HoverPreview items={stories} className="mt-2" />
    </div>
  )
}
