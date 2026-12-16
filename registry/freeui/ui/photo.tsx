import type { ComponentProps, CSSProperties } from "react"

import { cn } from "@/lib/utils"

/** A photo, with the versions a page may need in place of it. */
export type PhotoSource = {
  /** The photo. */
  src: string
  /** The same shot at night, shown when the theme is dark. Without one, dark mode shows src. */
  night?: string
  /** A tall crop shown on phones, below 640px wide. Dark mode shows night instead, when there is one. */
  portrait?: string
  /** What the photo shows, when it says something the words beside it do not. Without it the photo is decoration. */
  alt?: string
  /** The point to keep in frame when the box crops the photo, as CSS background-position. */
  position?: string
}

export interface PhotoProps extends Omit<ComponentProps<"div">, "children"> {
  photo: PhotoSource
  /** Loads the photo before the stylesheet asks for it. For the one photo on the first screen. */
  priority?: boolean
}

// The day, phone and night photos are layers of one background, so only the one on screen is
// downloaded, and a photo that fails to load leaves the muted fill instead of a broken image.
// The rules are in a stylesheet rather than utilities so their order is fixed: night wins over portrait.
const css = `
[data-slot="photo"]{background-image:var(--photo)}
@media (max-width:639px){[data-slot="photo"]{background-image:var(--photo-portrait,var(--photo))}}
:where(.dark) [data-slot="photo"]{background-image:var(--photo-night,var(--photo))}
`

/**
 * What to fetch early for a priority photo, each for the screens that show it. The theme's class is
 * not known before the page is drawn, so the night photo goes to screens that prefer dark.
 */
function preloads({ src, night, portrait }: PhotoSource) {
  const light = night ? "(prefers-color-scheme: light)" : ""
  const and = (...parts: string[]) => parts.filter(Boolean).join(" and ") || undefined
  return [
    { href: src, media: and(light, portrait ? "(min-width: 640px)" : "") },
    ...(portrait ? [{ href: portrait, media: and(light, "(max-width: 639px)") }] : []),
    ...(night ? [{ href: night, media: "(prefers-color-scheme: dark)" }] : []),
  ]
}

const url = (src: string) => `url("${src.replace(/"/g, "%22")}")`

/**
 * A photo that fills its box: cropped to it like object-fit: cover, with a night version for dark
 * mode and a tall crop for phones. Give the box its size, such as an aspect ratio or inset-0.
 */
export function Photo({ photo, priority = false, className, style, ...props }: PhotoProps) {
  const vars = {
    "--photo": url(photo.src),
    ...(photo.night ? { "--photo-night": url(photo.night) } : null),
    ...(photo.portrait ? { "--photo-portrait": url(photo.portrait) } : null),
    backgroundPosition: photo.position,
    ...style,
  } as CSSProperties
  return (
    <>
      <style href="freeui-photo" precedence="default">
        {css}
      </style>
      {priority
        ? preloads(photo).map(({ href, media }) => (
            <link key={href} rel="preload" as="image" href={href} fetchPriority="high" media={media} />
          ))
        : null}
      <div
        data-slot="photo"
        {...(photo.alt ? { role: "img", "aria-label": photo.alt } : { "aria-hidden": true })}
        className={cn("bg-muted bg-cover bg-center bg-no-repeat", className)}
        style={vars}
        {...props}
      />
    </>
  )
}
