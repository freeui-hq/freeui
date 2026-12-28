import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"
import { Photo, type PhotoSource } from "@/registry/freeui/ui/photo"

export type ProcessTile = {
  /** The step, in a word or two. */
  title: string
  /** Up to four short points under it, as a list. */
  points?: string[]
  /** One sentence, in place of the points. */
  text?: string
  photo: PhotoSource
}

export interface ProcessTilesProps extends Omit<ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  /** Three steps read best, side by side. */
  tiles?: ProcessTile[]
}

const TILES: ProcessTile[] = [
  {
    title: "Cut",
    points: ["Waxed cotton from Lancashire", "Patterns sized on real walkers", "Every panel cut by hand"],
    photo: { src: "/images/scenes/upland/workshop.webp" },
  },
  {
    title: "Tested",
    text: "Each design spends a winter on the fells before we sell it.",
    photo: { src: "/images/scenes/upland/pack.webp" },
  },
  {
    title: "Mended",
    points: ["Free repairs for life", "Spare buttons and buckles", "Send it back, we fix it"],
    photo: { src: "/images/scenes/upland/boots.webp" },
  },
]

/**
 * How something is made or done, as three tiles side by side, each naming the step, with a few
 * points about it over a photo.
 */
export function ProcessTiles({
  title = "Made to be walked in, then mended",
  description = "Fellwalk makes a small range of walking gear in Kendal, and keeps it going for as long as you do.",
  tiles = TILES,
  className,
  ...props
}: ProcessTilesProps) {
  return (
    <section data-slot="process-tiles" className={cn("py-16 sm:py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6">
        {title || description ? (
          <div className="max-w-2xl">
            {title ? <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2> : null}
            {description ? <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p> : null}
          </div>
        ) : null}

        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {tiles.map((tile) => (
            <li key={tile.title} className="group flex flex-col overflow-hidden rounded-2xl bg-muted/60 p-2">
              <div className="flex-1 p-4 pb-8">
                <h3 className="text-xl font-medium tracking-[-0.02em]">{tile.title}</h3>
                {tile.points?.length ? (
                  <ul className="mt-3 space-y-1 text-muted-foreground">
                    {tile.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : tile.text ? (
                  <p className="mt-3 text-pretty text-muted-foreground">{tile.text}</p>
                ) : null}
              </div>
              <div className="relative isolate aspect-[4/3] overflow-hidden rounded-xl">
                <Photo
                  photo={tile.photo}
                  className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.03]"
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
