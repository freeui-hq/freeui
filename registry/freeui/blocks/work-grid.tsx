import * as React from "react"

import { cn } from "@/lib/utils"
import { SharedElement } from "@/registry/freeui/ui/page-transition"
import { Reveal } from "@/registry/freeui/ui/reveal"

export type WorkGridProject = {
  /** Unique on the page. #work-<id> links to the project's place in the grid. */
  id: string
  client: string
  /** What it was, in one line. */
  title: string
  /** The discipline, the year or both, such as "Website, 2026". */
  meta?: string
  /** Photo URL. Without one, or until it loads, a picture drawn from the theme colour shows. */
  image?: string
  /** The part of the photo to keep when it is cropped, as CSS writes it, such as "top". Defaults to the centre. */
  position?: string
  href: string
}

export interface WorkGridProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: string
  description?: string
  projects?: WorkGridProject[]
  /** A link to all the work, after the last project. null hides it. */
  action?: { label: string; href: string } | null
  /** Each picture grows into the cover of its case study. Needs Page Transition and a router's link. */
  morph?: boolean
  /**
   * The component the links render as, such as next/link. A Server Component cannot hand that one to
   * a Client Component, so this file has no "use client".
   */
  link?: React.ElementType
}

const PROJECTS: WorkGridProject[] = [
  {
    id: "tidewater",
    client: "Tidewater",
    title: "Sailing lessons, booked by the tide",
    meta: "Identity and website, 2026",
    image: "/images/covers/sailcloth.webp",
    href: "#",
  },
  {
    id: "fernhill",
    client: "Fernhill",
    title: "A first week that people finish",
    meta: "Product, 2026",
    image: "/images/covers/ferns.webp",
    href: "#",
  },
  {
    id: "lumio",
    client: "Lumio",
    title: "Sixty components, one set of rules",
    meta: "Design system, 2025",
    image: "/images/covers/frosted-sphere.webp",
    href: "#",
  },
  {
    id: "northpeak",
    client: "Northpeak",
    title: "A field app for crews without signal",
    meta: "Product, 2025",
    image: "/images/covers/snowy-ridge.webp",
    href: "#",
  },
  {
    id: "kite",
    client: "Kite",
    title: "A name people can fly",
    meta: "Identity, 2024",
    image: "/images/covers/kite-sky.webp",
    href: "#",
  },
]

/** Where a project hangs on the twelve columns, and the shape of its picture. */
type Spot = { place: string; shape: string }

const LANDSCAPE = "aspect-4/3"
const PORTRAIT = "aspect-4/5 md:aspect-[15/16] lg:aspect-3/4"

const FIRST: Spot = { place: "md:col-span-12", shape: "aspect-4/3 md:aspect-video" }

// A landscape and a portrait as tall as each other, then the two the other way round, and again.
// The one on the right always hangs lower.
const PAIRS: Spot[] = [
  { place: "md:col-span-7", shape: LANDSCAPE },
  { place: "md:col-span-5 md:mt-28 lg:col-span-4 lg:col-start-9", shape: PORTRAIT },
  { place: "md:col-span-5 lg:col-span-4", shape: PORTRAIT },
  { place: "md:col-span-7 md:col-start-6 md:mt-28", shape: LANDSCAPE },
]

/** The last project, when it has no partner. The link to all the work takes the rest of its row. */
const ODD: Spot = { place: "md:col-span-8", shape: LANDSCAPE }

function spotOf(index: number, count: number) {
  if (index === 0) return FIRST
  if (index === count - 1 && index % 2 === 1) return ODD
  return PAIRS[(index - 1) % PAIRS.length]!
}

// Large words on a rule, which is inked from end to end while their link is pointed at.
const ruled = cn(
  "relative border-b pb-3 text-2xl font-medium tracking-[-0.03em] [overflow-wrap:anywhere] lg:text-3xl",
  "after:bg-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:transition-transform rtl:after:origin-right",
  "after:duration-700 after:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:after:transition-none",
  "group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100"
)

/** A box for a picture. Given a name, it grows into the box of that name on the next page. */
function Frame({ name, ...props }: React.ComponentProps<"div"> & { name?: string }) {
  return name ? <SharedElement name={name} {...props} /> : <div {...props} />
}

// Where the sun stands in each drawn picture. The second two are for portraits.
const SUNS = [
  [68, 40],
  [34, 46],
  [52, 37],
  [44, 42],
] as const

/** A low sun over a horizon, in the theme colour. */
function DrawnPicture({ index }: { index: number }) {
  const [x, y] = SUNS[index % SUNS.length]!
  return (
    <svg
      viewBox="0 0 100 75"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
    >
      <path
        d="M0 0h100v75H0z"
        className="fill-[color-mix(in_oklab,var(--primary)_10%,var(--background))]"
      />
      <circle
        cx={x}
        cy={y}
        r={15}
        className="fill-[color-mix(in_oklab,var(--primary)_42%,var(--background))]"
      />
      <path
        d="M0 48h100v27H0z"
        className="fill-[color-mix(in_oklab,var(--primary)_20%,var(--background))]"
      />
    </svg>
  )
}

/**
 * A studio's projects as large pictures on twelve columns. The first takes all of them, and the
 * rest hang in pairs of a landscape and a portrait, which swap sides from one pair to the next.
 */
export function WorkGrid({
  title = "Selected work",
  description = "Five projects from the last three years, and what changed after each one.",
  projects = PROJECTS,
  action = { label: "All work", href: "#" },
  morph = false,
  link: Link = "a",
  className,
  ...props
}: WorkGridProps) {
  const Client = title ? "h3" : "h2"

  return (
    <section data-slot="work-grid" className={cn("py-24 sm:py-32", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6">
        {title ? (
          <div className="mb-12 grid gap-6 sm:mb-16 lg:grid-cols-12 lg:[align-items:last_baseline]">
            {/* The margin takes back the space letters carry before them, which shows at this size. */}
            <h2 className="-ms-[0.045em] text-[clamp(2.75rem,7vw,5rem)] leading-none font-medium tracking-[-0.045em] text-balance [overflow-wrap:anywhere] lg:col-span-8">
              {title}
            </h2>
            {description ? (
              <p className="text-muted-foreground max-w-md text-lg text-pretty lg:col-span-4">
                {description}
              </p>
            ) : null}
          </div>
        ) : null}

        <ul className="grid gap-y-14 md:grid-cols-12 md:gap-x-6 md:gap-y-24">
          {projects.map((project, index) => {
            const { place, shape } = spotOf(index, projects.length)
            return (
              <li key={project.id} id={`work-${project.id}`} className={cn("scroll-mt-24", place)}>
                <Reveal preset="mask" amount={0.15}>
                  <Link href={project.href} className="group block outline-none">
                    <Frame
                      aria-hidden
                      name={morph ? `work-${project.id}` : undefined}
                      className={cn(
                        "group-focus-visible:ring-ring/50 relative overflow-hidden group-focus-visible:ring-[3px]",
                        shape
                      )}
                    >
                      <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.025] motion-safe:group-focus-visible:scale-[1.025]">
                        {/* The photo sits above the drawn picture, so a missing photo leaves that. */}
                        <DrawnPicture index={index} />
                        {project.image ? (
                          <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{
                              backgroundImage: `url("${project.image}")`,
                              backgroundPosition: project.position,
                            }}
                          />
                        ) : null}
                      </div>
                    </Frame>
                    <Client
                      className={cn(
                        ruled,
                        "mt-4",
                        index === 0 && "md:mt-6 md:text-4xl lg:text-5xl"
                      )}
                    >
                      {project.client}
                    </Client>
                    <p className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1">
                      <span>{project.title}</span>
                      {project.meta ? (
                        <span className="text-muted-foreground">{project.meta}</span>
                      ) : null}
                    </p>
                  </Link>
                </Reveal>
              </li>
            )
          })}
          {action ? (
            // Beside a project with no partner, on the same line as its rule.
            <li
              className={
                projects.length % 2 ? "md:col-span-12" : "md:col-span-4 md:self-end md:pb-9"
              }
            >
              <Link
                href={action.href}
                className="group focus-visible:ring-ring/50 -m-3 block rounded-sm p-3 outline-none focus-visible:ring-[3px]"
              >
                <span className={cn(ruled, "flex items-center justify-between gap-4")}>
                  {action.label}
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.25}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                    className="size-6 shrink-0 rtl:-scale-x-100"
                  >
                    <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
                  </svg>
                </span>
              </Link>
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  )
}
