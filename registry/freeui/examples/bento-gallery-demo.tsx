import { BentoGallery } from "@/registry/freeui/blocks/bento-gallery"

/** A frame of fixed height, so the lightbox fills the preview instead of a page taller than it. */
export default function BentoGalleryDemo() {
  return (
    <div className="bg-background h-[820px] overflow-y-auto">
      <BentoGallery />
    </div>
  )
}
