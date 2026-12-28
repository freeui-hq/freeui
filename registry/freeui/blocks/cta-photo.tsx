import type { ComponentProps, ElementType } from "react"

import { cn } from "@/lib/utils"
import { Photo, type PhotoSource } from "@/registry/freeui/ui/photo"

type Action = { label: string; href: string }

export interface CtaPhotoProps extends Omit<ComponentProps<"section">, "title"> {
  /** The photo behind the words. A calm one, with room on the left. */
  photo?: PhotoSource
  title?: string
  description?: string
  primaryAction?: Action
  secondaryAction?: Action | null
  /** The component the links render as, such as next/link. */
  link?: ElementType
}

const PHOTO: PhotoSource = {
  src: "/images/scenes/coastal-kitchen/harbour.webp",
  night: "/images/scenes/coastal-kitchen/harbour-night.webp",
  position: "60% 50%",
}

/**
 * A closing call to action on a photo: the heading, a sentence and the buttons on the left of a
 * wide photo, darkened behind the words so they stay readable.
 */
export function CtaPhoto({
  photo = PHOTO,
  title = "A table by the window",
  description = "We seat forty, Wednesday to Sunday. Book up to eight weeks ahead, or walk in for the bar.",
  primaryAction = { label: "Book a table", href: "#" },
  secondaryAction = { label: "Call us", href: "#" },
  link: Link = "a",
  className,
  ...props
}: CtaPhotoProps) {
  return (
    <section data-slot="cta-photo" className={cn("py-16 sm:py-24", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="relative isolate flex min-h-[26rem] items-end overflow-hidden rounded-2xl text-white sm:min-h-[30rem]">
          <Photo photo={photo} className="absolute inset-0 -z-20" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.6),rgb(0_0_0/0.15)_60%),linear-gradient(to_right,rgb(0_0_0/0.3),transparent_70%)]"
          />
          <div className="flex w-full flex-col gap-8 p-8 sm:p-12 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-5xl">{title}</h2>
              {description ? <p className="mt-4 text-lg text-pretty text-white/85">{description}</p> : null}
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href={primaryAction.href}
                className="inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-medium whitespace-nowrap text-black transition-colors outline-none hover:bg-white/85 focus-visible:ring-[3px] focus-visible:ring-white/60"
              >
                {primaryAction.label}
              </Link>
              {secondaryAction ? (
                <Link
                  href={secondaryAction.href}
                  className="inline-flex h-11 items-center rounded-full px-5 text-sm font-medium whitespace-nowrap text-white ring-1 ring-white/40 transition-colors outline-none ring-inset hover:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-white/60"
                >
                  {secondaryAction.label}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
