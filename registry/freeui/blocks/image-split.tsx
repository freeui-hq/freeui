import type { ComponentProps, ElementType } from "react"

import { cn } from "@/lib/utils"
import { Photo, type PhotoSource } from "@/registry/freeui/ui/photo"

export type ImageSplitRow = {
  /** A word or two above the title, such as the part of the place it is about. */
  eyebrow?: string
  title: string
  text: string
  photo: PhotoSource
  action?: { label: string; href: string }
}

export interface ImageSplitProps extends Omit<ComponentProps<"section">, "title"> {
  /** A heading over all the rows. Empty leaves it out. */
  title?: string
  /** Two to four rows, the photo on alternate sides. */
  rows?: ImageSplitRow[]
  /** Photo and words side by side, changing sides on each row, or the rows as columns next to each other. */
  layout?: "rows" | "columns"
  /** With rows, which side the first row's photo sits on, from wide screens up. */
  firstPhoto?: "start" | "end"
  /** The component the links render as, such as next/link. */
  link?: ElementType
}

const ROWS: ImageSplitRow[] = [
  {
    eyebrow: "The bread",
    title: "Baked in the morning, gone by nine",
    text: "Our sourdough proves overnight and goes in the oven at six. It comes to every table with oil from a grove we visit each autumn.",
    photo: { src: "/images/scenes/coastal-kitchen/bread-and-oil.webp" },
  },
  {
    eyebrow: "The kitchen",
    title: "Whatever the boats brought in",
    text: "The menu is written at noon, after the harbour. Four cooks, one open kitchen and a stove you can see from every seat.",
    photo: { src: "/images/scenes/coastal-kitchen/kitchen.webp" },
    action: { label: "Read today's menu", href: "#" },
  },
]

/**
 * Photos and words side by side, a row at a time, the photo changing sides on each row: for the
 * parts of a place, a product or a way of working that a picture explains best. Set layout to
 * columns to stand them next to each other instead.
 */
export function ImageSplit({
  title = "",
  rows = ROWS,
  layout = "rows",
  firstPhoto = "start",
  link: Link = "a",
  className,
  ...props
}: ImageSplitProps) {
  const columns = layout === "columns"
  return (
    <section data-slot="image-split" className={cn("py-16 sm:py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6">
        {title ? <h2 className="mb-12 max-w-2xl text-3xl font-medium tracking-[-0.035em] text-balance sm:mb-16 sm:text-4xl">{title}</h2> : null}
        <div className={columns ? "grid gap-x-4 gap-y-12 md:auto-cols-fr md:grid-flow-col" : "flex flex-col gap-16 sm:gap-24"}>
          {rows.map((row, index) => {
            const photoEnd = (index % 2 === 1) === (firstPhoto === "start")
            return (
              <article key={row.title} className={cn("grid grid-cols-1 content-start gap-6", !columns && "items-center gap-8 md:grid-cols-12 md:gap-12")}>
                <Photo
                  photo={row.photo}
                  className={cn("aspect-[4/3] w-full rounded-2xl", !columns && "md:col-span-7", !columns && photoEnd && "md:order-last")}
                />
                <div className={columns ? "max-w-lg" : "md:col-span-5"}>
                  {row.eyebrow ? <p className="text-sm font-medium text-muted-foreground">{row.eyebrow}</p> : null}
                  <h3 className={cn("mt-3 text-2xl font-medium tracking-[-0.03em] text-balance", !columns && "sm:text-3xl")}>{row.title}</h3>
                  <p className="mt-4 text-lg text-pretty text-muted-foreground">{row.text}</p>
                  {row.action ? (
                    <p className="mt-6">
                      <Link
                        href={row.action.href}
                        className="rounded-sm font-medium underline decoration-foreground/30 underline-offset-4 transition-colors outline-none hover:decoration-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        {row.action.label}
                      </Link>
                    </p>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
