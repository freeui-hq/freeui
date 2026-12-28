"use client"

import * as React from "react"
import { preload } from "react-dom"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { CopyButton } from "@/registry/freeui/ui/copy-button"

export type ArticleAuthor = {
  name: string
  /** Shown under the name, e.g. "Marketing at Kite". */
  role?: string
  /** Photo URL. Without one, or while it loads, the initials are shown. */
  image?: string
}

export interface ArticleProps extends Omit<React.ComponentProps<"article">, "title"> {
  /** A short label above the title. */
  category?: string
  title?: string
  /** A sentence or two under the title. */
  excerpt?: string
  author?: ArticleAuthor
  /** As people read it, e.g. "Dec 1, 2026". */
  date?: string
  /** Machine-readable, e.g. "2026-12-01". */
  dateTime?: string
  /** e.g. "6 min read". */
  readingTime?: string
  /** A wide image under the header, loaded first. Its alt text is read out. null hides it. */
  cover?: { src: string; alt: string } | null
  /** Where the "Back to blog" links lead. */
  backHref?: string
}

type TocEntry = { id: string; label: string; level: 2 | 3 }

const AUTHOR: ArticleAuthor = {
  name: "Nina Petrova",
  role: "Marketing at Kite",
  image: "/images/people/nina-petrova.webp",
}

const COVER = {
  src: "/images/covers/kite-fabric.webp",
  alt: "Close-up of pale violet ripstop kite fabric with a stitched seam",
}

const TEMPLATE = `# two-week-release.yml
ship: thursday, week 2, 10:00
freeze: tuesday, week 2, 12:00
checklist:
  - Changelog written by the people who built the feature
  - Docs updated for every new setting
  - Rollback tried on staging
  - Support briefed on the three questions we expect`

const BODY = (
  <>
    <p>
      Kite ships to customers every other Thursday. We have kept that rhythm for 48 releases in a row, and launch day
      is now the calmest day of our fortnight. We did not get there by working longer hours. We got there by deciding
      a few things once and writing them down.
    </p>
    <p>
      This post walks through a release from the inside: the timeline we follow, the checklist that runs it and the
      one meeting we kept. All of it lives in Kite, so you can copy the template and try it on your next launch.
    </p>

    <h2>Why every two weeks</h2>
    <p>
      We tried weekly releases first. Every Friday felt like a deadline, and half of each week went into getting ready
      to ship instead of building. Monthly releases had the opposite problem. They grew so large that nobody could say
      what was in them, and one late feature held back twenty finished ones.
    </p>
    <p>
      Two weeks is long enough to finish something real and short enough that missing a release costs little. The
      date never moves. When a feature is not ready, it waits for the next release, which is never more than fourteen
      days away. That one rule ended most of the arguments we used to have about launch dates.
    </p>

    <h2>The timeline</h2>
    <p>Every release follows the same fortnight. The days are fixed, so nobody has to ask what happens next.</p>
    <ol>
      <li>Monday, week one: we pick what ships. Each item gets an owner and a reason it matters to customers.</li>
      <li>Thursday, week one: drafts of the changelog and the docs open in Kite, next to the work they describe.</li>
      <li>Tuesday, week two, at noon: we freeze the release. Fixes still go in. New work waits.</li>
      <li>Wednesday, week two: the launch review, the one meeting we kept.</li>
      <li>Thursday, week two: we ship.</li>
    </ol>
    <p>
      Work that is not ready by the freeze still merges, behind a feature flag. The code keeps moving with everyone
      else&apos;s, and the flag turns on in a later release, once its owner says it is done.
    </p>

    <h3>Launch day</h3>
    <p>
      Launch day is boring on purpose. Feature flags turn on at 10:00 Sofia time. The changelog goes live five minutes
      later, and the email to customers follows at 11:00, once we have watched the error rates for an hour. Support
      already has answers to the three questions we expect most, before anyone writes in.
    </p>
    <p>
      One person, the launch owner, watches the dashboards and has the final word on rolling back. The role rotates,
      so everyone on the team has done it at least twice.
    </p>
    <p>
      Nobody deploys after 15:00 on a Thursday. If something breaks late in the day, we roll back first and look for
      the cause on Friday morning, with coffee.
    </p>

    <h2>The checklist</h2>
    <p>
      The checklist is a template in Kite. Every release starts as a copy of it, so the work of remembering happens
      once instead of every two weeks. This is the version we use today:
    </p>
    <pre>
      <code>{TEMPLATE}</code>
    </pre>
    <p>
      Each item has an owner and a reason. When we cannot remember why an item is there, we delete it. The list has
      shrunk from 31 items to 14 in two years, and our releases got smoother, not riskier. To start a release from the
      same template, run <code>kite new --template two-week-release</code>.
    </p>

    <h2>The one meeting we kept</h2>
    <p>
      We used to hold a planning meeting, a status meeting and a go or no-go call for every release. Now there is one:
      the launch review on Wednesday, twenty-five minutes, with everyone who owns an item on the checklist.
    </p>
    <p>
      We walk the checklist from top to bottom. Each owner says done, not done or blocked. A blocked item gets a
      decision in the room: fix it today, or move it to the next release. Nothing else is on the agenda, and the
      meeting ends early more often than not. Notes go into the release itself, next to the items they are about,
      so nobody has to hunt for a separate document afterwards.
    </p>
    <blockquote>
      <p>If it is not on the checklist, it does not block the launch.</p>
    </blockquote>
    <p>
      Lena wrote that line on the whiteboard after our third release in a row slipped for a reason nobody had written
      down. It has kept us honest since. A worry that matters becomes a checklist item with an owner. A worry that
      does not goes away.
    </p>
    <p>
      If your team wants to try this, start with the date. Pick a day, keep it for six releases and write down every
      reason you were tempted to move it. Most of those reasons belong on your checklist.
    </p>
  </>
)

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]"

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

// A heading counts as reached once its top passes a line 30% down the scroll area. The band
// reaches far above the screen, so a heading stays reached after it scrolls out of view.
const READING_BAND = "100000px 0px -70% 0px"

// Going to a section scrolls only the nearest scroller, so a page in a frame leaves the page around
// it where it is. TypeScript's DOM types do not list container yet.
const TO_SECTION = { block: "start", container: "nearest" } as ScrollIntoViewOptions

// The body is plain HTML, styled without a typography plugin. Every rule sits in :where(), so a class
// on an element in the body wins over it. Blocks keep their space below them and headings above, so
// the first element needs no reset and adjacent margins collapse.
const bodyClass = [
  "leading-[1.75] break-words sm:leading-[1.7] [:where(&)_p]:text-pretty",
  "[:where(&)_:is(p,ul,ol)]:mb-[1.25em]",
  "[:where(&)_:is(h2,h3)]:mb-[0.5em] [:where(&)_:is(h2,h3)]:scroll-mt-4 [:where(&)_:is(h2,h3)]:font-semibold [:where(&)_:is(h2,h3)]:tracking-tight [:where(&)_:is(h2,h3)]:text-balance [:where(&)_:is(h2,h3)]:outline-none",
  "[:where(&)_h2]:mt-[2em] [:where(&)_h2]:text-2xl [:where(&)_h2]:leading-tight sm:[:where(&)_h2]:text-[1.75rem]",
  "[:where(&)_h3]:mt-[1.6em] [:where(&)_h3]:text-xl [:where(&)_h3]:leading-snug",
  "[:where(&)_ul]:list-disc [:where(&)_ol]:list-decimal [:where(&)_:is(ul,ol)]:pl-[1.5em]",
  "[:where(&)_li]:mt-[0.5em] [:where(&)_li]:pl-[0.25em] [:where(&)_li]:marker:text-muted-foreground",
  "[:where(&)_strong]:font-semibold",
  "[:where(&)_a]:font-medium [:where(&)_a]:text-[color-mix(in_srgb,var(--primary),var(--foreground)_25%)] [:where(&)_a]:underline [:where(&)_a]:decoration-[color-mix(in_srgb,var(--primary)_40%,var(--background))] [:where(&)_a]:underline-offset-4 [:where(&)_a:hover]:decoration-primary",
  "[:where(&)_blockquote]:my-[1.6em] [:where(&)_blockquote]:border-l-2 [:where(&)_blockquote]:border-primary [:where(&)_blockquote]:pl-[1.1em] [:where(&)_blockquote]:text-[1.125em] [:where(&)_blockquote]:leading-normal [:where(&)_blockquote]:font-medium [:where(&)_blockquote]:text-balance",
  "[:where(&)_:not(pre)>code]:rounded-md [:where(&)_:not(pre)>code]:bg-muted [:where(&)_:not(pre)>code]:px-[0.4em] [:where(&)_:not(pre)>code]:py-[0.15em] [:where(&)_:not(pre)>code]:font-mono [:where(&)_:not(pre)>code]:text-[0.85em] [:where(&)_:not(pre)>code]:box-decoration-clone",
  "[:where(&)_pre]:my-6 [:where(&)_pre]:overflow-x-auto [:where(&)_pre]:rounded-xl [:where(&)_pre]:border [:where(&)_pre]:bg-muted/50 [:where(&)_pre]:px-5 [:where(&)_pre]:py-4 [:where(&)_pre]:font-mono [:where(&)_pre]:text-[0.8125rem] [:where(&)_pre]:leading-relaxed",
  "[:where(&)_figure]:my-8 [:where(&)_figure_img]:w-full [:where(&)_figure_img]:rounded-xl [:where(&)_figure_img]:border",
  "[:where(&)_figcaption]:mt-3 [:where(&)_figcaption]:text-sm [:where(&)_figcaption]:leading-normal [:where(&)_figcaption]:text-muted-foreground",
  "[:where(&)_hr]:my-10",
].join(" ")

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

/** An id made from a heading's text, unique in the document. */
function idFor(heading: HTMLElement) {
  const base =
    (heading.textContent ?? "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "") || "section"
  let id = base
  for (let n = 2; document.getElementById(id); n++) id = `${base}-${n}`
  return id
}

/** The nearest ancestor that scrolls, or null for the page. */
function scrollParent(node: Element): HTMLElement | null {
  for (let element = node.parentElement; element && element !== document.body; element = element.parentElement) {
    const { overflowY } = getComputedStyle(element)
    if (/(auto|scroll|overlay)/.test(overflowY) && element.scrollHeight > element.clientHeight) return element
  }
  return null
}

/**
 * Keeps the chosen entry highlighted until the scroll it started has been still for a moment, then
 * runs `then`, which marks the section on screen in case the scroll stopped short.
 */
function hold(timer: React.RefObject<number>, then?: () => void) {
  window.clearTimeout(timer.current)
  timer.current = window.setTimeout(() => {
    timer.current = 0
    then?.()
  }, 150)
}

const pageLink = () => window.location.href.replace(/#.*$/, "")

/**
 * Whether the page is still the one the document was loaded with, as after a reload or a Back that
 * loads it. Only there can the browser have put the reader back where they were. After a
 * client-side navigation the scroll is whatever the page before left.
 */
function onLoadedPage() {
  const [load] = performance.getEntriesByType("navigation")
  return !load || load.name.replace(/#.*$/, "") === pageLink()
}

function Avatar({ author, className }: { author: ArticleAuthor; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-muted font-semibold text-muted-foreground",
        className
      )}
    >
      {initials(author.name)}
      {author.image ? (
        <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${author.image}")` }} />
      ) : null}
    </span>
  )
}

/** The cover photo on a layer above one drawn from the theme colour, so a missing photo still leaves a cover. */
function Cover({ src, alt }: { src: string; alt: string }) {
  // Most likely the largest thing on the page, so fetch it before the layout asks for it.
  preload(src, { as: "image", fetchPriority: "high" })
  return (
    <div
      role="img"
      aria-label={alt}
      className="relative mt-10 aspect-[16/9] overflow-hidden rounded-2xl border sm:mt-12 sm:aspect-[2/1] sm:rounded-3xl"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(140deg, oklch(from var(--primary) calc(l + 0.33) calc(c * 0.32) h), oklch(from var(--primary) calc(l + 0.16) calc(c * 0.62) calc(h + 35)))",
        }}
      >
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,color-mix(in_oklch,var(--background)_45%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--background)_45%,transparent)_1px,transparent_1px)] [background-size:32px_32px]" />
        <div className="absolute -right-16 -bottom-24 size-96 rounded-full bg-background/35" />
      </div>
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${src}")` }} />
    </div>
  )
}

function Dot() {
  return (
    <span aria-hidden className="px-1.5">
      ·
    </span>
  )
}

function BackLink({ href, className }: { href: string; className?: string }) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground",
        focusRing,
        className
      )}
    >
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
        <path d="M9.5 3.5 5 8l4.5 4.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Back to blog
    </a>
  )
}

/**
 * One blog post: the header with its author, date and reading time, a wide cover, the body set for
 * reading, an author card at the end, and a table of contents that marks the section being read.
 */
export function Article({
  category = "Inside Kite",
  title = "How we launch Kite every two weeks",
  excerpt = "The checklist, the timeline and the one meeting we kept. What a release looks like from the inside, with the templates we use.",
  author = AUTHOR,
  date = "Dec 1, 2026",
  dateTime = "2026-12-01",
  readingTime = "6 min read",
  cover = COVER,
  backHref = "#",
  className,
  children = BODY,
  ...props
}: ArticleProps) {
  const reduce = useReducedMotion()
  const id = React.useId()
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const endRef = React.useRef<HTMLDivElement>(null)
  const holding = React.useRef(0)
  // null until the body has been read after mount; then the headings found, possibly none.
  const [entries, setEntries] = React.useState<TocEntry[] | null>(null)
  const [active, setActive] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)

  // The table of contents follows the body: it is rebuilt from the h2 and h3 elements whenever the
  // body changes. A heading is reached once it passes the reading line; the section being read is
  // the last heading reached, or the last one of all once the end of the article is in view.
  React.useEffect(() => {
    const body = bodyRef.current
    const end = endRef.current
    if (!body || !end) return
    const scroller = scrollParent(body)
    // With no root, a page in a same-origin frame is measured against the top window, not its own.
    const root = scroller ?? document
    let headings: HTMLElement[] = []
    let signature = ""
    let first = true
    let ended = false
    const reached = new Set<Element>()

    const update = () => {
      if (holding.current) return
      const current = ended ? headings.at(-1) : headings.findLast((heading) => reached.has(heading))
      setActive(current?.id ?? null)
    }
    const band = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (record.isIntersecting) reached.add(record.target)
          else reached.delete(record.target)
        }
        update()
      },
      { root, rootMargin: READING_BAND }
    )
    const bottom = new IntersectionObserver(
      (records) => {
        ended = records[records.length - 1]!.isIntersecting
        update()
      },
      { root }
    )
    bottom.observe(end)

    const scan = () => {
      const found = Array.from(body.querySelectorAll<HTMLElement>("h2, h3"))
      const named = found.filter((heading) => !heading.id)
      for (const heading of named) heading.id = idFor(heading)
      const next = found.map((heading) => `${heading.id} ${heading.textContent}`).join("\n")
      if (next === signature && found.every((heading, index) => heading === headings[index])) return
      band.disconnect()
      reached.clear()
      headings = found
      signature = next
      headings.forEach((heading) => band.observe(heading))
      setEntries(
        headings.map((heading) => ({
          id: heading.id,
          label: heading.textContent?.trim() ?? "",
          level: heading.tagName === "H3" ? 3 : 2,
        }))
      )
      // The browser looked for the link's heading before it had an id, so go there now, unless it
      // already put the reader back where they were, as on a reload or Back.
      if (first && (!onLoadedPage() || (scroller?.scrollTop ?? window.scrollY) === 0)) {
        const target = named.find((heading) => `#${encodeURIComponent(heading.id)}` === window.location.hash)
        target?.scrollIntoView(TO_SECTION)
      }
      first = false
    }
    const mutations = new MutationObserver(scan)
    mutations.observe(body, { subtree: true, childList: true, characterData: true, attributeFilter: ["id"] })
    scan()

    const target = scroller ?? window
    // While a jump holds the highlight, every scroll event extends the hold.
    const onScroll = () => {
      if (holding.current) hold(holding, update)
    }
    target.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      band.disconnect()
      bottom.disconnect()
      mutations.disconnect()
      target.removeEventListener("scroll", onScroll)
      window.clearTimeout(holding.current)
    }
  }, [])

  function jump(event: React.MouseEvent<HTMLAnchorElement>, target: string) {
    const heading = document.getElementById(target)
    if (!heading || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    // The entry is added before the page moves, so the one Back returns to keeps the reader's place.
    const hash = `#${encodeURIComponent(target)}`
    if (window.location.hash !== hash) window.history.pushState(null, "", hash)
    // The heading lands its small scroll margin below the page's scroll-padding-top. A sticky header
    // should set that on html to clear itself, as Floating Navbar does.
    heading.scrollIntoView({ ...TO_SECTION, behavior: reduce ? "instant" : "smooth" })
    hold(holding)
    setActive(target)
    // Like a native anchor, the next Tab continues from the section.
    if (!heading.hasAttribute("tabindex")) {
      heading.setAttribute("tabindex", "-1")
      heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true })
    }
    heading.focus({ preventScroll: true })
  }

  return (
    <article data-slot="article" className={cn("relative", className)} {...props}>
      <div className="mx-auto max-w-6xl px-6 pt-10 pb-24 sm:pt-14">
        <header>
          <BackLink href={backHref} className="-ml-0.5" />
          <div className="mt-10 max-w-3xl sm:mt-14">
            {category ? (
              <p className="mb-3 text-sm font-medium text-[color-mix(in_srgb,var(--primary),var(--foreground)_25%)]">
                {category}
              </p>
            ) : null}
            <h1 className="text-4xl font-medium tracking-[-0.035em] text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
              {title}
            </h1>
            {excerpt ? <p className="mt-5 text-lg text-pretty text-muted-foreground sm:text-xl">{excerpt}</p> : null}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="flex min-w-0 flex-1 basis-64 items-center gap-3">
              <Avatar author={author} className="size-11 text-sm" />
              <div className="min-w-0 text-sm">
                <p>
                  <span className="font-medium">{author.name}</span>
                  {author.role ? (
                    <span className="text-muted-foreground">
                      <Dot />
                      {author.role}
                    </span>
                  ) : null}
                </p>
                <p className="text-muted-foreground">
                  <time dateTime={dateTime}>{date}</time>
                  {readingTime ? (
                    <>
                      <Dot />
                      {readingTime}
                    </>
                  ) : null}
                </p>
              </div>
            </div>
            <CopyButton
              value={pageLink}
              label="Copy link"
              copiedLabel="Link copied"
              className="border bg-background shadow-xs"
            />
          </div>
        </header>

        {cover ? <Cover src={cover.src} alt={cover.alt} /> : null}

        <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-16">
          {entries === null || entries.length ? (
            <nav
              aria-labelledby={`${id}toc`}
              className="min-w-0 self-start rounded-xl border lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:-mx-1 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto lg:rounded-none lg:border-0 lg:px-1 lg:pb-1"
            >
              <p id={`${id}toc`} className="hidden text-sm font-medium lg:block">
                On this page
              </p>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${id}toc-list`}
                onClick={() => setOpen((value) => !value)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium lg:hidden",
                  focusRing
                )}
              >
                On this page
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden
                  className={cn(
                    "size-4 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none",
                    EASE,
                    open && "rotate-180"
                  )}
                >
                  <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {/* Folds on small screens. Hidden while folded, so its links leave the Tab order. */}
              <div
                className={cn(
                  "grid transition-[grid-template-rows,visibility] duration-300 motion-reduce:transition-none lg:visible lg:grid-rows-[1fr]",
                  EASE,
                  open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
                )}
              >
                <div className="min-h-0 overflow-hidden lg:overflow-visible">
                  <ul id={`${id}toc-list`} className="mx-4 mt-1 mb-4 border-l text-sm lg:mx-0 lg:mt-3 lg:mb-0">
                    {(entries ?? []).map((entry) => {
                      const on = entry.id === active
                      return (
                        <li key={entry.id} className="relative">
                          {on ? (
                            <motion.span
                              layoutId={`${id}toc-indicator`}
                              aria-hidden
                              className="absolute inset-y-0 -left-px w-0.5 rounded-full bg-primary"
                              transition={reduce ? { duration: 0 } : SPRING}
                            />
                          ) : null}
                          <a
                            href={`#${entry.id}`}
                            aria-current={on ? "true" : undefined}
                            onClick={(event) => jump(event, entry.id)}
                            className={cn(
                              "block rounded-sm py-1.5 pr-2 leading-snug transition-colors",
                              entry.level === 3 ? "pl-7" : "pl-4",
                              on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                              focusRing
                            )}
                          >
                            {entry.label}
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
            </nav>
          ) : null}

          {/* 33em keeps body lines near 68 characters. */}
          <div className="min-w-0 max-w-[33em] text-[1.0625rem] sm:text-lg lg:col-start-1 lg:row-start-1">
            <div ref={bodyRef} className={bodyClass}>
              {children}
            </div>

            <footer className="mt-16 flex flex-wrap items-center gap-x-4 gap-y-5 rounded-2xl border bg-muted/40 p-5 text-base sm:p-6">
              <Avatar author={author} className="size-14" />
              <div className="min-w-0 flex-1 basis-48">
                <p className="text-sm text-muted-foreground">Written by</p>
                <p className="font-semibold">{author.name}</p>
                {author.role ? <p className="text-sm text-muted-foreground">{author.role}</p> : null}
              </div>
              <BackLink
                href={backHref}
                className="h-9 rounded-full border bg-background px-3.5 font-medium text-foreground shadow-xs hover:bg-muted dark:bg-input/30 dark:hover:bg-input/50"
              />
            </footer>
          </div>
        </div>
      </div>
      <div ref={endRef} aria-hidden className="pointer-events-none absolute bottom-0 left-0 h-px w-px" />
    </article>
  )
}
