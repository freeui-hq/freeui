import type { ComponentProps, ElementType } from "react"

import { cn } from "@/lib/utils"
import { Photo, type PhotoSource } from "@/registry/freeui/ui/photo"

type Action = { label: string; href: string }

export interface HeroPhotoProps extends Omit<ComponentProps<"section">, "title"> {
  /** The photo behind everything. Give it a night version and a phone crop when you have them. */
  photo?: PhotoSource
  /** A short line above the title, such as where the place is. */
  eyebrow?: string
  title?: string
  description?: string
  primaryAction?: Action | null
  secondaryAction?: Action | null
  /** On the photo, or above it on the page, with the photo in a frame below. */
  words?: "over" | "above"
  /** Where the words sit: at the start, or in the middle. */
  align?: "start" | "center"
  /** A small line in the corner about the photo, such as the place and the month. */
  caption?: string
  /** The component the links render as, such as next/link. */
  link?: ElementType
}

// The photo settles and the words arrive in CSS, from the first paint, without waiting for JavaScript.
const css = `@keyframes fui-hero-photo-settle{from{scale:1.06}}
@keyframes fui-hero-photo-rise{from{opacity:0;translate:0 0.75rem}}`

const rise = "animate-[fui-hero-photo-rise_0.7s_cubic-bezier(0.22,1,0.36,1)_backwards] motion-reduce:animate-none"

const PHOTO: PhotoSource = {
  src: "/images/scenes/pine-cabins/cabin-by-the-lake.webp",
  night: "/images/scenes/pine-cabins/cabin-by-the-lake-night.webp",
  portrait: "/images/scenes/pine-cabins/cabin-in-the-pines.webp",
  position: "62% 50%",
}

/**
 * A photo from edge to edge with the words on it: a line about the place, the title, a sentence and
 * one or two actions, and a darkening behind the words so they stay readable on any photo. Or, with
 * words="above", the words on the page and the photo whole below them.
 */
export function HeroPhoto({
  photo = PHOTO,
  eyebrow = "Hollow Pines · Lake Vesi, Finland",
  title = "Six cabins at the edge of the lake",
  description = "Sauna on the shore, breakfast at your door and nothing to do until dinner. Open all year.",
  primaryAction = { label: "Check dates", href: "#" },
  secondaryAction = { label: "See the cabins", href: "#" },
  words = "over",
  align = "start",
  caption = "Lake Vesi, October",
  link: Link = "a",
  className,
  ...props
}: HeroPhotoProps) {
  const center = align === "center"
  const above = words === "above"
  return (
    <section
      data-slot="hero-photo"
      className={cn(
        above
          ? "flex flex-col"
          : cn("relative isolate flex min-h-[min(92svh,64rem)] overflow-hidden text-white", center ? "items-center" : "items-end"),
        className
      )}
      {...props}
    >
      <style href="fui-hero-photo" precedence="default">
        {css}
      </style>
      {above ? null : (
        <>
          <Photo
            photo={photo}
            priority
            className="absolute inset-0 -z-20 animate-[fui-hero-photo-settle_2.4s_cubic-bezier(0.22,1,0.36,1)_backwards] motion-reduce:animate-none"
          />
          {/* Darkens the photo where the words are, and leaves the rest of it alone. */}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 -z-10",
              center
                ? "bg-[radial-gradient(70%_60%_at_50%_50%,rgb(0_0_0/0.5),rgb(0_0_0/0.15))]"
                : "bg-[linear-gradient(to_top,rgb(0_0_0/0.62),rgb(0_0_0/0.2)_45%,transparent_70%),linear-gradient(to_right,rgb(0_0_0/0.35),transparent_60%)]"
            )}
          />
        </>
      )}

      <div
        className={cn(
          "mx-auto flex w-full max-w-6xl flex-col px-6",
          above ? "pt-16 pb-10 sm:pt-24 sm:pb-14" : "pt-32 pb-12 sm:pb-16",
          center && "items-center text-center"
        )}
      >
        {eyebrow ? (
          <p className={cn("text-sm font-medium", above ? "text-muted-foreground" : "text-white/80", rise)} style={{ animationDelay: "0.15s" }}>
            {eyebrow}
          </p>
        ) : null}
        <h1
          className={cn(
            "mt-4 max-w-4xl text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.98] font-medium tracking-[-0.035em] text-balance",
            rise
          )}
          style={{ animationDelay: "0.25s" }}
        >
          {title}
        </h1>
        {description ? (
          <p
            className={cn("mt-6 max-w-xl text-lg text-pretty sm:text-xl", above ? "text-muted-foreground" : "text-white/85", rise)}
            style={{ animationDelay: "0.4s" }}
          >
            {description}
          </p>
        ) : null}
        {primaryAction || secondaryAction ? (
          <div className={cn("mt-9 flex flex-wrap items-center gap-3", rise)} style={{ animationDelay: "0.55s" }}>
            {primaryAction ? (
              <Link
                href={primaryAction.href}
                className={cn(
                  "inline-flex h-12 items-center rounded-full px-6 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px]",
                  above
                    ? "bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50"
                    : "bg-white text-black hover:bg-white/85 focus-visible:ring-white/60"
                )}
              >
                {primaryAction.label}
              </Link>
            ) : null}
            {secondaryAction ? (
              <Link
                href={secondaryAction.href}
                className={cn(
                  "inline-flex h-12 items-center rounded-full px-5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px]",
                  above
                    ? "bg-muted hover:bg-accent focus-visible:ring-ring/50"
                    : "text-white ring-1 ring-white/40 ring-inset hover:bg-white/10 focus-visible:ring-white/60"
                )}
              >
                {secondaryAction.label}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>

      {above ? (
        <figure className={cn("mx-auto w-full max-w-[88rem] px-3 sm:px-6", rise)} style={{ animationDelay: "0.3s" }}>
          <Photo photo={photo} priority className="aspect-[4/5] w-full rounded-3xl sm:aspect-[2/1]" />
          {caption ? <figcaption className="mt-3 text-xs text-muted-foreground">{caption}</figcaption> : null}
        </figure>
      ) : caption ? (
        <p className="absolute right-6 bottom-5 hidden text-xs text-white/70 sm:block">{caption}</p>
      ) : null}
    </section>
  )
}
