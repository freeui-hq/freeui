import type { ComponentProps, ElementType } from "react"

import { cn } from "@/lib/utils"
import { Photo, type PhotoSource } from "@/registry/freeui/ui/photo"

export type HeroEditorialFact = { label: string; value: string }

export interface HeroEditorialProps extends Omit<ComponentProps<"section">, "title"> {
  /** A short line above the title, such as what the place is and where. */
  eyebrow?: string
  title?: string
  /** The photo, set in a frame beside the words. */
  photo?: PhotoSource
  /** A line under the photo saying what it shows, as a magazine would. */
  caption?: string
  description?: string
  /** Two to four facts people look for first, such as the price, the size and when. */
  facts?: HeroEditorialFact[]
  /** The one link, under the facts. null hides it. */
  action?: { label: string; href: string } | null
  /** Which side the photo sits on, from wide screens up. */
  photoSide?: "start" | "end"
  /** The component the link renders as, such as next/link. */
  link?: ElementType
}

const css = "@keyframes fui-hero-editorial-rise{from{opacity:0;translate:0 0.75rem}}"
const rise = "animate-[fui-hero-editorial-rise_0.7s_cubic-bezier(0.22,1,0.36,1)_backwards] motion-reduce:animate-none"

const PHOTO: PhotoSource = {
  src: "/images/scenes/townhouses/street.webp",
  night: "/images/scenes/townhouses/street-night.webp",
  alt: "A row of new pale brick townhouses behind young trees on a quiet street.",
  position: "50% 55%",
}

const FACTS: HeroEditorialFact[] = [
  { label: "Homes", value: "Five, three bedrooms each" },
  { label: "Gardens", value: "Walled, south facing" },
  { label: "Ready", value: "Spring 2027" },
]

/**
 * A magazine's opening page: a large title across the top, a framed photo with a caption under it,
 * and beside the photo a sentence, a short list of facts and one link.
 */
export function HeroEditorial({
  eyebrow = "Alder Row · Five houses in Walthamstow",
  title = "Brick houses with gardens, built to last a century",
  photo = PHOTO,
  caption = "Alder Row from the street, March",
  description = "Five three-bedroom houses on a quiet street, with oak floors, tall windows and a walled garden each. Two are still for sale.",
  facts = FACTS,
  action = { label: "Book a viewing", href: "#" },
  photoSide = "start",
  link: Link = "a",
  className,
  ...props
}: HeroEditorialProps) {
  return (
    <section data-slot="hero-editorial" className={cn("py-16 sm:py-24", className)} {...props}>
      <style href="fui-hero-editorial" precedence="default">
        {css}
      </style>
      <div className="mx-auto max-w-6xl px-6">
        {eyebrow ? (
          <p className={cn("text-sm font-medium text-muted-foreground", rise)} style={{ animationDelay: "0.1s" }}>
            {eyebrow}
          </p>
        ) : null}
        <h1
          className={cn(
            "mt-4 max-w-5xl text-[clamp(2.5rem,6.4vw,5.25rem)] leading-[0.98] font-medium tracking-[-0.035em] text-balance",
            rise
          )}
          style={{ animationDelay: "0.2s" }}
        >
          {title}
        </h1>

        <div className="mt-12 grid gap-8 sm:mt-16 md:grid-cols-12 md:gap-10">
          <figure
            className={cn("md:col-span-8", photoSide === "end" && "md:order-last", rise)}
            style={{ animationDelay: "0.35s" }}
          >
            <Photo photo={photo} priority className="aspect-[4/3] w-full rounded-2xl sm:aspect-[3/2]" />
            {caption ? <figcaption className="mt-3 text-sm text-muted-foreground">{caption}</figcaption> : null}
          </figure>

          <div
            className={cn("flex flex-col md:col-span-4 md:pt-1", rise)}
            style={{ animationDelay: "0.5s" }}
          >
            {description ? <p className="text-lg text-pretty">{description}</p> : null}
            {facts.length ? (
              <dl className="mt-8 border-t">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex justify-between gap-6 border-b py-3 text-sm">
                    <dt className="text-muted-foreground">{fact.label}</dt>
                    <dd className="text-end font-medium">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {action ? (
              <p className="mt-8">
                <Link
                  href={action.href}
                  className="inline-flex h-11 items-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-6 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {action.label}
                </Link>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
