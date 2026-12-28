import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"
import { Parallax } from "@/registry/freeui/ui/parallax"
import { Photo, type PhotoSource } from "@/registry/freeui/ui/photo"

export interface PhotoBandProps extends ComponentProps<"section"> {
  /** A wide, quiet photo: a landscape, a texture, a place. */
  photo?: PhotoSource
  /** A short line on the photo, such as where it was taken. Empty hides it. */
  caption?: string
  /** Edge to edge, or inside the page's column with rounded corners. */
  width?: "full" | "contained"
  /** The photo moves a little slower than the page as it scrolls. Reduced motion holds it still. */
  parallax?: boolean
}

const PHOTO: PhotoSource = {
  src: "/images/scenes/pine-cabins/forest.webp",
  night: "/images/scenes/pine-cabins/forest-night.webp",
}

/**
 * A wide photo on its own between two sections, to let a page breathe: edge to edge or inside the
 * column, with a short caption, drifting a little slower than the page as it scrolls.
 */
export function PhotoBand({
  photo = PHOTO,
  caption = "The forest behind the cabins",
  width = "full",
  parallax = true,
  className,
  ...props
}: PhotoBandProps) {
  const contained = width === "contained"
  return (
    <section data-slot="photo-band" className={cn(contained && "mx-auto max-w-6xl px-6", className)} {...props}>
      <figure
        className={cn(
          "relative isolate aspect-[4/3] overflow-hidden sm:aspect-[21/9]",
          contained && "rounded-2xl"
        )}
      >
        {parallax ? (
          // The photo overhangs the band by half the speed on each side, so it never shows an edge.
          <Parallax speed={0.2} className="absolute inset-0 -z-10">
            <Photo photo={photo} className="absolute inset-x-0 -inset-y-[10%]" />
          </Parallax>
        ) : (
          <Photo photo={photo} className="absolute inset-0 -z-10" />
        )}
        {caption ? (
          <figcaption className="absolute bottom-0 left-0 m-4 rounded-full bg-black/45 px-3 py-1 text-xs text-white backdrop-blur-sm sm:m-6">
            {caption}
          </figcaption>
        ) : null}
      </figure>
    </section>
  )
}
