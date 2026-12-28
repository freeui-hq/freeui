import type { ComponentProps, ElementType } from "react"

import { cn } from "@/lib/utils"
import { Photo, type PhotoSource } from "@/registry/freeui/ui/photo"

export type PhotoCard = {
  title: string
  /** A short line of facts under the title, such as the size and who it sleeps. */
  meta?: string
  /** The price as people say it, such as "From €240 a night". */
  price?: string
  /** A word on the photo, such as "Two left". Only when it is true. */
  badge?: string
  photo: PhotoSource
  href?: string
}

export interface PhotoCardsProps extends Omit<ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  /** Two to six cards: rooms, homes, dishes or products. */
  cards?: PhotoCard[]
  /** A link beside the heading to all of them. null hides it. */
  action?: { label: string; href: string } | null
  /** The component the links render as, such as next/link. */
  link?: ElementType
}

const CARDS: PhotoCard[] = [
  {
    title: "Lake cabin",
    meta: "Sleeps 2 · 28 m² · Window onto the water",
    price: "From €240 a night",
    photo: { src: "/images/scenes/pine-cabins/bedroom.webp" },
    href: "#",
  },
  {
    title: "Forest cabin",
    meta: "Sleeps 4 · 41 m² · Wood stove",
    price: "From €310 a night",
    photo: { src: "/images/scenes/pine-cabins/fireplace.webp" },
    href: "#",
  },
  {
    title: "Sauna on the shore",
    meta: "Every evening from five · For guests",
    price: "Included",
    photo: { src: "/images/scenes/pine-cabins/sauna.webp" },
    href: "#",
  },
]

/**
 * Photo cards in a grid, each with a title, a line of facts and a price, for the rooms of a stay,
 * the homes of a development or the things a shop makes. The whole card is the link.
 */
export function PhotoCards({
  title = "Stay with us",
  description = "Every cabin has its own sauna hour, a kitchen and a window onto the trees.",
  cards = CARDS,
  action = { label: "All cabins", href: "#" },
  link: Link = "a",
  className,
  ...props
}: PhotoCardsProps) {
  return (
    <section data-slot="photo-cards" className={cn("py-16 sm:py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            {title ? <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{title}</h2> : null}
            {description ? <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p> : null}
          </div>
          {action ? (
            <Link
              href={action.href}
              className="shrink-0 rounded-sm font-medium underline decoration-foreground/30 underline-offset-4 transition-colors outline-none hover:decoration-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {action.label}
            </Link>
          ) : null}
        </div>

        <ul className="mt-10 grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const body = (
              <>
                <div className="relative isolate aspect-[4/5] overflow-hidden rounded-2xl">
                  <Photo
                    photo={card.photo}
                    className="absolute inset-0 -z-10 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.03]"
                  />
                  {card.badge ? (
                    <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">
                      {card.badge}
                    </span>
                  ) : null}
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="font-medium">{card.title}</h3>
                  {card.price ? <p className="shrink-0 text-sm">{card.price}</p> : null}
                </div>
                {card.meta ? <p className="mt-1 text-sm text-muted-foreground">{card.meta}</p> : null}
              </>
            )
            return (
              <li key={card.title}>
                {card.href ? (
                  <Link
                    href={card.href}
                    className="group block rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="group">{body}</div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
