import * as React from "react"
import { preload } from "react-dom"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"
import { SharedElement } from "@/registry/freeui/ui/page-transition"

export type CaseStudyFact = {
  label: string
  value: string
  /** Makes the value a link. */
  href?: string
}

export type CaseStudyPicture = {
  src: string
  /** What the picture shows, for people who cannot see it. */
  alt: string
  /** A line under the picture. */
  caption?: string
}

export type CaseStudyResult = {
  /** Counts up from 0 the first time it is in view. */
  value: number
  /** Intl.NumberFormat options, such as { style: "percent" }, which shows 0.38 as 38%. */
  format?: Intl.NumberFormatOptions
  /** Short text after the number, such as "s". */
  suffix?: string
  /** What the number counts. */
  label: string
}

/** Paragraphs under a heading. Without a title they are set larger, as an introduction. */
export type CaseStudyText = { type: "text"; title?: string; paragraphs: React.ReactNode[] }

/** One picture takes the whole width and two make a pair. */
export type CaseStudyPictures = { type: "pictures"; pictures: CaseStudyPicture[] }

/** Two to four large numbers. */
export type CaseStudyResults = { type: "results"; title?: string; results: CaseStudyResult[] }

export type CaseStudyQuote = {
  type: "quote"
  quote: string
  name: string
  role?: string
  /** Photo URL. Until it loads, or if it fails, the initials show. */
  image?: string
}

export type CaseStudySection = CaseStudyText | CaseStudyPictures | CaseStudyResults | CaseStudyQuote

export type CaseStudyCover = {
  src: string
  /** What the picture shows, for people who cannot see it. */
  alt: string
  /** The part of the photo to keep when it is cropped, as CSS writes it, such as "top". */
  position?: string
}

/** A project in a Work Grid is one of these too. */
export type CaseStudyNext = {
  id?: string
  client: string
  title: string
  href: string
  /** Photo URL. Without one, or until it loads, a picture drawn from the theme colour shows. */
  image?: string
  /** The part of the photo to keep when it is cropped, as CSS writes it, such as "top". */
  position?: string
  /** The words beside the client. */
  label?: string
}

export interface CaseStudyProps extends Omit<React.ComponentProps<"article">, "title"> {
  /** The project's id, the same as in Work Grid. morph pairs the two pictures by it. */
  id?: string
  client?: string
  title?: string
  /** Up to four: the year, what you did, the team, a link. */
  facts?: CaseStudyFact[]
  /** The large picture under the header, loaded first. null hides it. */
  cover?: CaseStudyCover | null
  sections?: CaseStudySection[]
  /** The project to read next. null hides it. */
  next?: CaseStudyNext | null
  /** The link back to all the work. null hides it. */
  back?: { label: string; href: string } | null
  /** The cover grows out of the picture that was clicked. Needs Page Transition and a router's link. */
  morph?: boolean
  /**
   * The component the links render as, such as next/link. A Server Component cannot hand that one to
   * a Client Component, so this file has no "use client".
   */
  link?: React.ElementType
  /** Locale for the results. */
  locale?: string
}

const FACTS: CaseStudyFact[] = [
  { label: "Year", value: "2026" },
  { label: "What we did", value: "Identity, website" },
  { label: "Team", value: "Three people, ten weeks" },
  { label: "See it", value: "tidewater.example", href: "#" },
]

const COVER = {
  src: "/images/covers/sailcloth.webp",
  alt: "A white sail full of wind above a deep blue sea",
}

const SECTIONS: CaseStudySection[] = [
  {
    type: "text",
    paragraphs: [
      "Tidewater has taught people to sail since 1974. Until last spring, booking a lesson meant a phone call between nine and five, and a whiteboard behind the desk.",
    ],
  },
  {
    type: "text",
    title: "The problem",
    paragraphs: [
      "We spent two days in the office and listened. Every call asked the same three things. Which class am I? Is the tide right that day? Is there a seat? The answers were all on the whiteboard, where only one person could read them.",
      "Half the people who started a booking gave up before the end of it. Most had called from work, between two meetings, and were told to ring back when the new tide tables were in.",
    ],
  },
  {
    type: "pictures",
    pictures: [
      {
        src: "/images/covers/shoreline.webp",
        alt: "Gentle waves running up a sandy shore, seen from above",
        caption: "The bay at low water in April, where the palette starts.",
      },
    ],
  },
  {
    type: "text",
    title: "What changed",
    paragraphs: [
      "We put the whiteboard where everyone can read it. The home page is now the next six weeks of tides, and each lesson sits on the tide it sails with. You pick a day, see the seats that are left and pay, on a phone, in under a minute.",
      "The colour does the explaining. A first lesson is the pale blue of the shallows, and every class after it is a shade deeper. Instructors can read the week from across the yard.",
    ],
  },
  {
    type: "pictures",
    pictures: [
      {
        src: "/images/covers/ceramic-tiles.webp",
        alt: "Rows of glazed tiles graded from pale to dark blue",
        caption: "Seven blues, one for each class.",
      },
      {
        src: "/images/covers/pencils.webp",
        alt: "A wooden box of pencils graded from pale green to navy",
        caption: "The same seven, for the instructors.",
      },
    ],
  },
  {
    type: "results",
    title: "The first season",
    results: [
      {
        value: 0.38,
        format: { style: "percent" },
        label: "more lessons sold, with the same twelve boats",
      },
      { value: 52, suffix: "s", label: "to book one, where a phone call took four minutes" },
      { value: 9, label: "calls a day in August, down from 64" },
    ],
  },
  {
    type: "quote",
    quote: "The phone stopped ringing and we thought something was broken. We were full.",
    name: "Lena Brandt",
    role: "Founder, Tidewater",
    image: "/images/people/lena-brandt.webp",
  },
]

const NEXT = {
  id: "fernhill",
  client: "Fernhill",
  title: "A first week that people finish",
  href: "#",
  image: "/images/covers/ferns.webp",
}

const display = "font-medium tracking-[-0.045em] text-balance [overflow-wrap:anywhere]"

const heading = "text-2xl font-medium tracking-[-0.03em] text-balance lg:text-3xl"

const focusRing = "rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/** The cover and the next project's picture, from one edge of the page to the other. */
const bleed =
  "relative aspect-4/3 max-h-[85svh] w-full overflow-hidden sm:aspect-video xl:aspect-21/9"

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

/** A box for a picture. Given a name, it grows out of the box of that name on the page before. */
function Frame({ name, ...props }: React.ComponentProps<"div"> & { name?: string }) {
  return name ? <SharedElement name={name} {...props} /> : <div {...props} />
}

/** Fills its box with a photo, over a low sun drawn in the theme colour, which a missing photo leaves. */
function Photo({ src, position }: { src?: string; position?: string }) {
  return (
    <>
      <svg
        viewBox="0 0 100 75"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        // The second of a pair faces the other way.
        className="absolute inset-0 size-full [figure:nth-child(even)_&]:-scale-x-100"
      >
        <path
          d="M0 0h100v75H0z"
          className="fill-[color-mix(in_oklab,var(--primary)_10%,var(--background))]"
        />
        <circle
          cx="58"
          cy="40"
          r="15"
          className="fill-[color-mix(in_oklab,var(--primary)_42%,var(--background))]"
        />
        <path
          d="M0 48h100v27H0z"
          className="fill-[color-mix(in_oklab,var(--primary)_20%,var(--background))]"
        />
      </svg>
      {src ? (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${src}")`, backgroundPosition: position }}
        />
      ) : null}
    </>
  )
}

function Text({ title, paragraphs }: CaseStudyText) {
  const body = paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)

  return title ? (
    <section className="grid gap-x-6 gap-y-5 md:grid-cols-12 md:items-baseline">
      <h2 className={cn(heading, "md:col-span-4")}>{title}</h2>
      {/* 32em keeps lines to about 70 characters. */}
      <div className="max-w-[32em] space-y-[1.1em] text-lg leading-[1.65] text-pretty md:col-span-8">
        {body}
      </div>
    </section>
  ) : (
    <div className="grid gap-x-6 md:grid-cols-12">
      <div className="space-y-[0.8em] text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.25] font-medium tracking-[-0.025em] text-pretty md:col-span-8 md:col-start-5">
        {body}
      </div>
    </div>
  )
}

function Pictures({ pictures }: CaseStudyPictures) {
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
      {pictures.map((picture, index) => {
        // With an odd number, the first takes the whole width and the rest make pairs.
        const wide = index === 0 && pictures.length % 2 === 1
        return (
          <figure key={picture.src} className={cn(wide && "sm:col-span-2")}>
            <div
              role="img"
              aria-label={picture.alt}
              className={cn(
                "relative overflow-hidden",
                wide ? "aspect-4/3 sm:aspect-video" : "aspect-4/5"
              )}
            >
              <Photo src={picture.src} />
            </div>
            {picture.caption ? (
              <figcaption className="text-muted-foreground mt-3 text-sm">
                {picture.caption}
              </figcaption>
            ) : null}
          </figure>
        )
      })}
    </div>
  )
}

function Results({ title, results, locale }: CaseStudyResults & { locale: string }) {
  return (
    <section>
      {title ? <h2 className={cn(heading, "mb-6")}>{title}</h2> : null}
      {/* The numbers take the left margin, or as much as the longest of them needs. */}
      <dl className="md:grid md:grid-cols-[minmax(calc(100%/3-1rem),max-content)_1fr] md:gap-x-6">
        {results.map((result) => (
          <div
            key={result.label}
            className="flex flex-col border-t py-5 md:col-span-2 md:grid md:grid-cols-subgrid md:items-baseline"
          >
            <dt className="mt-2 max-w-[26em] text-lg text-pretty md:mt-0 lg:text-xl">
              {result.label}
            </dt>
            <dd className="order-first flex items-baseline text-[clamp(4rem,9vw,7rem)] leading-none font-medium tracking-[-0.02em]">
              <NumberTicker value={result.value} from={0} format={result.format} locales={locale} />
              {result.suffix ? (
                <span className="text-muted-foreground ms-[0.12em] text-[0.5em]">
                  {result.suffix}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Quote({ quote, name, role, image }: CaseStudyQuote) {
  return (
    <figure className="grid gap-x-6 gap-y-8 md:grid-cols-12">
      <blockquote
        className={cn(
          display,
          "text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.08] md:col-span-8 md:col-start-5"
        )}
      >
        {/* The opening mark hangs outside the margin. */}
        <p className="-indent-[0.42em]">“{quote}”</p>
      </blockquote>
      <figcaption className="flex gap-3 md:col-span-4 md:col-start-1 md:row-start-1">
        {image ? (
          <span
            aria-hidden
            className="bg-muted text-muted-foreground relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full text-sm font-medium"
          >
            {initials(name)}
            <span
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${image}")` }}
            />
          </span>
        ) : null}
        <span>
          <span className="block font-medium">{name}</span>
          {role ? <span className="text-muted-foreground block">{role}</span> : null}
        </span>
      </figcaption>
    </figure>
  )
}

function Section({ section, locale }: { section: CaseStudySection; locale: string }) {
  switch (section.type) {
    case "text":
      return <Text {...section} />
    case "pictures":
      return <Pictures {...section} />
    case "results":
      return <Results {...section} locale={locale} />
    case "quote":
      return <Quote {...section} />
  }
}

/**
 * One project, told in order on two margins: what people skim is on the left, what they read is on
 * the right, and pictures cross both.
 */
export function CaseStudy({
  id,
  client = "Tidewater",
  title = "Sailing lessons, booked by the tide",
  facts = FACTS,
  cover = COVER,
  sections = SECTIONS,
  next = NEXT,
  back = { label: "All work", href: "#" },
  morph = false,
  link: Link = "a",
  locale = "en-US",
  className,
  ...props
}: CaseStudyProps) {
  // The name Work Grid gives the same project's picture.
  const nameOf = (project?: string) => (morph && project ? `work-${project}` : undefined)
  // Tells a router that the link leads back, so transitions play the other way. An anchor has no such prop.
  const goingBack = typeof Link === "string" ? undefined : { transitionTypes: ["nav-back"] }
  // Most likely the largest thing on the screen, so it is fetched before the layout asks for it.
  if (cover) preload(cover.src, { as: "image", fetchPriority: "high" })

  return (
    <article id={id} data-slot="case-study" className={cn("pt-10", className)} {...props}>
      <header className="mx-auto max-w-6xl px-6">
        {back ? (
          <Link
            href={back.href}
            {...goingBack}
            className={cn(
              "text-muted-foreground hover:text-foreground inline-flex items-center gap-2 transition-colors",
              focusRing
            )}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="size-4 rtl:-scale-x-100"
            >
              <path d="M13.5 8h-11M7 3.5 2.5 8 7 12.5" />
            </svg>
            {back.label}
          </Link>
        ) : null}
        {/* The margin takes back the space letters carry before them, which shows at this size. */}
        <h1
          className={cn(
            display,
            "-ms-[0.045em] mt-10 text-[length:clamp(2.75rem,min(7.4vw,11svh),6rem)] leading-none lg:mt-14"
          )}
        >
          {client ? <span className="text-muted-foreground block">{client} </span> : null}
          {title}
        </h1>
        {facts.length ? (
          <dl className="mt-10 border-t sm:flex sm:gap-6 sm:pt-5 lg:mt-12">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="flex justify-between gap-6 border-b py-3 sm:block sm:min-w-0 sm:flex-1 sm:border-b-0 sm:py-0 md:first:flex-none md:first:basis-[calc(100%/3-1rem)]"
              >
                <dt className="text-muted-foreground shrink-0">{fact.label}</dt>
                <dd className="min-w-0 text-end font-medium [overflow-wrap:anywhere] sm:mt-1 sm:text-start">
                  {fact.href ? (
                    <Link
                      href={fact.href}
                      className={cn(
                        "decoration-foreground/30 hover:decoration-foreground underline underline-offset-4 transition-colors",
                        focusRing
                      )}
                    >
                      {fact.value}
                    </Link>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </header>

      {cover ? (
        <Frame
          name={nameOf(id)}
          role="img"
          aria-label={cover.alt}
          className={cn(bleed, "mt-10 lg:mt-12")}
        >
          <Photo src={cover.src} position={cover.position} />
        </Frame>
      ) : null}

      <div className="mx-auto max-w-6xl space-y-24 px-6 pt-24 pb-16 lg:space-y-32 lg:pt-32 lg:pb-24">
        {sections.map((section, index) => (
          <Section key={index} section={section} locale={locale} />
        ))}
      </div>

      {next ? (
        <Link
          href={next.href}
          className="group after:ring-ring/50 relative block outline-none after:pointer-events-none after:absolute after:inset-0 after:ring-inset focus-visible:after:ring-[3px]"
        >
          <div className="mx-auto max-w-6xl px-6 pt-8 pb-10 lg:pb-14">
            <h2
              className={cn(
                "relative border-b pb-3 md:grid md:grid-cols-12 md:items-baseline md:gap-x-6",
                // The rule is inked from end to end while the link is pointed at.
                "after:bg-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:transition-transform rtl:after:origin-right",
                "after:duration-700 after:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:after:transition-none",
                "group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100"
              )}
            >
              <span className="text-muted-foreground block md:col-span-4">
                {next.label ?? "Next project"}{" "}
              </span>
              <span
                className={cn(
                  display,
                  "-ms-[0.045em] block text-[clamp(2.75rem,7.4vw,6rem)] leading-[1.05] md:col-span-8"
                )}
              >
                {next.client}
              </span>
            </h2>
            <p className="mt-3 md:ps-[calc(100%/3+0.5rem)]">{next.title}</p>
          </div>
          <Frame aria-hidden name={nameOf(next.id)} className={bleed}>
            <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.025] motion-safe:group-focus-visible:scale-[1.025]">
              <Photo src={next.image} position={next.position} />
            </div>
          </Frame>
        </Link>
      ) : null}
    </article>
  )
}
