import type { ComponentProps, CSSProperties } from "react"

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
  /** Three steps read best, side by side and stepping down. */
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
 * How something is made or done, as three photos side by side that step down the page, each with a
 * small card inside it naming the step and a few points about it.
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
            {title ? <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl">{title}</h2> : null}
            {description ? <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p> : null}
          </div>
        ) : null}

        <ol className="mt-12 grid gap-6 sm:mt-16 md:grid-cols-3 md:gap-8">
          {tiles.map((tile, index) => (
            <li
              key={tile.title}
              // Each tile sits a step lower than the one before, in the layout, so nothing overlaps what follows.
              className="group relative isolate grid aspect-[4/3] place-items-center overflow-hidden rounded-[1.25rem] p-5 md:mt-(--step) md:self-start lg:p-6"
              style={{ "--step": `${index * 2}rem` } as CSSProperties}
            >
              <Photo
                photo={tile.photo}
                className="absolute inset-0 -z-10 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.03]"
              />
              <div className="w-full max-w-[19rem] rounded-xl border bg-background/95 p-4 text-foreground shadow-sm backdrop-blur-sm sm:p-5">
                <p className="flex items-baseline gap-2">
                  <span className="text-xs text-muted-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <span className="font-semibold">{tile.title}</span>
                </p>
                {tile.points?.length ? (
                  <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                    {tile.points.map((point) => (
                      <li key={point} className="flex gap-2">
                        <span aria-hidden className="mt-[0.6em] size-1 shrink-0 rounded-full bg-current" />
                        {point}
                      </li>
                    ))}
                  </ul>
                ) : tile.text ? (
                  <p className="mt-3 text-sm text-pretty text-muted-foreground">{tile.text}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
