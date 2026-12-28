"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type DocsLink = { label: string; href: string }
export type DocsNavSection = { title: string; links: DocsLink[] }
export type DocsTocItem = { id: string; label: string; level: 2 | 3 }

export interface DocsShellProps extends React.ComponentProps<"div"> {
  /** Name in the header and the menu; links home. */
  brand?: DocsLink
  /** Sections of links in the sidebar, and in the menu on small screens. */
  nav?: DocsNavSection[]
  /** The href of this page. Its link gets aria-current="page". */
  current?: string
  /** A search control for the header, such as a button that opens a command palette. */
  search?: React.ReactNode
  /** Links on the right of the header. */
  links?: DocsLink[]
  /** "auto" lists the h2 and h3 elements with ids in the content. Pass entries to set it, or null to hide it. */
  toc?: "auto" | DocsTocItem[] | null
  /** Shown as cards after the content. */
  prev?: DocsLink | null
  next?: DocsLink | null
}

const BRAND: DocsLink = { label: "Kite Docs", href: "#" }

const NAV: DocsNavSection[] = [
  {
    title: "Getting started",
    links: [
      { label: "Introduction", href: "#introduction" },
      { label: "Quickstart", href: "#quickstart" },
      { label: "Authentication", href: "#authentication" },
    ],
  },
  {
    title: "Guides",
    links: [
      { label: "Launches", href: "#launches" },
      { label: "Checklists", href: "#checklists" },
      { label: "Webhooks", href: "#webhooks" },
    ],
  },
  {
    title: "Reference",
    links: [
      { label: "REST API", href: "#rest-api" },
      { label: "CLI", href: "#cli" },
    ],
  },
]

const LINKS: DocsLink[] = [
  { label: "Changelog", href: "#" },
  { label: "Status", href: "#" },
]

const SPRING = { type: "spring", stiffness: 400, damping: 32 } as const

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

// Plain HTML from the page, styled without a typography plugin. Every rule sits in :where(), so a
// class on an element in the content wins over it.
const contentClass = [
  "text-[0.9375rem] leading-7 break-words",
  "[:where(&)_h1]:text-3xl [:where(&)_h1]:font-medium [:where(&)_h1]:tracking-[-0.035em] [:where(&)_h1]:text-balance sm:[:where(&)_h1]:text-4xl",
  "[:where(&)_h1+p]:mt-3 [:where(&)_h1+p]:text-lg [:where(&)_h1+p]:text-muted-foreground",
  "[:where(&)_h2]:mt-12 [:where(&)_h2]:text-2xl [:where(&)_h2]:font-medium [:where(&)_h2]:tracking-tight [:where(&)_h2]:outline-none",
  "[:where(&)_h3]:mt-8 [:where(&)_h3]:text-lg [:where(&)_h3]:font-semibold [:where(&)_h3]:outline-none",
  "[:where(&)_p]:mt-4",
  "[:where(&)_ul]:mt-4 [:where(&)_ul]:list-disc [:where(&)_ul]:pl-6 [:where(&)_ol]:mt-4 [:where(&)_ol]:list-decimal [:where(&)_ol]:pl-6",
  "[:where(&)_li]:mt-1.5 [:where(&)_li]:pl-1 [:where(&)_li]:marker:text-muted-foreground",
  "[:where(&)_a]:font-medium [:where(&)_a]:text-primary [:where(&)_a]:underline [:where(&)_a]:decoration-primary/40 [:where(&)_a]:underline-offset-4 [:where(&)_a:hover]:decoration-primary",
  "[:where(&)_:not(pre)>code]:rounded-md [:where(&)_:not(pre)>code]:bg-muted [:where(&)_:not(pre)>code]:px-1.5 [:where(&)_:not(pre)>code]:py-0.5 [:where(&)_:not(pre)>code]:font-mono [:where(&)_:not(pre)>code]:text-[0.85em]",
  "[:where(&)_pre]:mt-5 [:where(&)_pre]:overflow-x-auto [:where(&)_pre]:rounded-xl [:where(&)_pre]:border [:where(&)_pre]:bg-muted/50 [:where(&)_pre]:px-4 [:where(&)_pre]:py-3.5 [:where(&)_pre]:font-mono [:where(&)_pre]:text-[0.8125rem] [:where(&)_pre]:leading-6",
  "[:where(&)_table]:mt-6 [:where(&)_table]:block [:where(&)_table]:w-max [:where(&)_table]:max-w-full [:where(&)_table]:overflow-x-auto [:where(&)_table]:rounded-xl [:where(&)_table]:border [:where(&)_table]:text-sm",
  "[:where(&)_thead]:bg-muted/50 [:where(&)_th]:border-b [:where(&)_th]:px-4 [:where(&)_th]:py-2.5 [:where(&)_th]:text-left [:where(&)_th]:font-medium",
  "[:where(&)_td]:border-b [:where(&)_td]:px-4 [:where(&)_td]:py-2.5 [:where(&)_td]:align-top [:where(&)_tr:last-child>td]:border-b-0",
  "[:where(&)_blockquote]:mt-4 [:where(&)_blockquote]:border-l-2 [:where(&)_blockquote]:pl-4 [:where(&)_blockquote]:text-muted-foreground",
].join(" ")

/** The nearest ancestor that scrolls, or null for the window. */
function scrollParent(node: Element): HTMLElement | null {
  for (let element = node.parentElement; element && element !== document.body; element = element.parentElement) {
    const { overflowY } = getComputedStyle(element)
    if (/(auto|scroll|overlay)/.test(overflowY) && element.scrollHeight > element.clientHeight) return element
  }
  return null
}

/** The visible part of the scroll area, in viewport coordinates. */
function scrollport(scroller: HTMLElement | null) {
  if (!scroller) return { top: 0, height: document.documentElement.clientHeight }
  return { top: scroller.getBoundingClientRect().top + scroller.clientTop, height: scroller.clientHeight }
}

/** How far below the top of the scroll area a target lands: its scroll margin plus the area's scroll padding. */
function landing(target: Element, scroller: HTMLElement | null) {
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
  const padding = parseFloat(getComputedStyle(scroller ?? document.documentElement).scrollPaddingTop) || 0
  return margin + padding
}

/**
 * The section being read: the first heading not yet scrolled past the line under the header, if it
 * sits in the top half of the view, or else the one before it. At the end of the page, the last one.
 */
function sectionInView(headings: HTMLElement[], scroller: HTMLElement | null, line: number, atEnd: boolean) {
  const last = headings.length - 1
  if (last < 0) return null
  if (atEnd) return headings[last]!.id
  const { top, height } = scrollport(scroller)
  const index = headings.findIndex((heading) => heading.getBoundingClientRect().bottom > top + line)
  if (index === -1) return headings[last]!.id
  const belowMiddle = index > 0 && headings[index]!.getBoundingClientRect().top > top + height / 2
  return headings[belowMiddle ? index - 1 : index]!.id
}

const tocEntry = (heading: HTMLElement): DocsTocItem => ({
  id: heading.id,
  label: heading.textContent?.trim() ?? "",
  level: heading.tagName === "H3" ? 3 : 2,
})

/** Keeps the chosen entry highlighted until the scroll it started has been still for a moment. */
function hold(timer: React.RefObject<number>) {
  window.clearTimeout(timer.current)
  timer.current = window.setTimeout(() => (timer.current = 0), 150)
}

function Brand({ brand, onClick }: { brand: DocsLink; onClick?: () => void }) {
  return (
    <a
      href={brand.href}
      onClick={onClick}
      className={cn("flex shrink-0 items-center gap-2 rounded-md font-semibold tracking-tight", focusRing)}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-primary">
        <path d="M12 2 21 11 12 22 3 11 12 2Z" />
      </svg>
      {brand.label}
    </a>
  )
}

function SectionLinks({
  nav,
  current,
  onNavigate,
}: {
  nav: DocsNavSection[]
  current?: string
  onNavigate?: () => void
}) {
  const id = React.useId()
  return (
    <nav aria-label="Docs" className="flex flex-col gap-7 text-sm">
      {nav.map((section, index) => (
        <div key={section.title}>
          <p id={`${id}${index}`} className="px-3 font-medium">
            {section.title}
          </p>
          <ul aria-labelledby={`${id}${index}`} className="mt-2 flex flex-col gap-0.5">
            {section.links.map((link) => {
              const here = link.href === current
              return (
                <li key={`${link.label}${link.href}`}>
                  <a
                    href={link.href}
                    aria-current={here ? "page" : undefined}
                    onClick={onNavigate}
                    className={cn(
                      "block rounded-lg px-3 py-1.5 transition-colors",
                      focusRing,
                      here
                        ? "bg-accent font-medium text-accent-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function PageCard({ link, rel }: { link: DocsLink; rel: "prev" | "next" }) {
  return (
    <a
      href={link.href}
      rel={rel}
      className={cn(
        "flex flex-col gap-1 rounded-xl border px-4 py-3.5 transition-colors hover:bg-muted/50",
        rel === "next" && "items-end text-right sm:col-start-2",
        focusRing
      )}
    >
      <span className="text-xs text-muted-foreground">{rel === "prev" ? "Previous" : "Next"}</span>
      <span className="flex items-center gap-1.5 font-medium">
        {rel === "prev" ? <Arrow className="rotate-180" /> : null}
        {link.label}
        {rel === "next" ? <Arrow /> : null}
      </span>
    </a>
  )
}

function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("size-4 text-muted-foreground", className)}>
      <path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * The frame for documentation pages: a sticky header with search, a sidebar of sections, the page
 * in the middle and an "On this page" list that marks the section in view, with previous and next cards.
 */
export function DocsShell({
  brand = BRAND,
  nav = NAV,
  current,
  search,
  links = LINKS,
  toc = "auto",
  prev = null,
  next = null,
  className,
  children,
  ...props
}: DocsShellProps) {
  const reduce = useReducedMotion()
  const id = React.useId()
  const menuRef = React.useRef<HTMLDialogElement>(null)
  const menuButtonRef = React.useRef<HTMLButtonElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const endRef = React.useRef<HTMLDivElement>(null)
  const holding = React.useRef(0)
  const [found, setFound] = React.useState<DocsTocItem[]>([])
  const [active, setActive] = React.useState<string | null>(null)
  const auto = toc === "auto"
  const entries = auto ? found : (toc ?? [])
  // A set list's ids as one string, so a new array with the same ids keeps the observers.
  const ids = Array.isArray(toc) ? toc.map((entry) => entry.id).join(" ") : null

  // A new page closes the menu.
  // Close the menu when the page changes, and when Next.js hides the page with Activity, which keeps
  // the DOM: a modal menu left open would make the page shown next inert.
  React.useLayoutEffect(() => {
    const menu = menuRef.current
    menu?.close()
    return () => menu?.close()
  }, [current])

  // The table of contents follows the content: it rebuilds when the headings change, and an
  // IntersectionObserver marks the section in view whenever a heading crosses the reading band,
  // from the line under the header down to the middle of the view.
  React.useEffect(() => {
    const content = contentRef.current
    const end = endRef.current
    if (!content || !end || (!auto && ids === null)) return
    const scroller = scrollParent(content)
    const root = scroller ?? document
    const line = landing(content, scroller)
    let headings: HTMLElement[] = []
    let signature = ""
    let atEnd = false

    const update = () => {
      if (holding.current) return
      const scrolled = (scroller ? scroller.scrollTop : window.scrollY) > 0
      setActive(sectionInView(headings, scroller, line, atEnd && scrolled))
    }
    const band = new IntersectionObserver(update, { root, rootMargin: `-${line}px 0px -50% 0px` })
    const bottom = new IntersectionObserver(
      (records) => {
        atEnd = records[records.length - 1]!.isIntersecting
        update()
      },
      { root }
    )
    bottom.observe(end)

    const scan = () => {
      const next = auto
        ? Array.from(content.querySelectorAll<HTMLElement>("h2[id], h3[id]"))
        : (ids ?? "").split(" ").flatMap((key) => document.getElementById(key) ?? [])
      const nextSignature = next.map((heading) => `${heading.id} ${heading.textContent}`).join("\n")
      if (nextSignature === signature && next.every((heading, index) => heading === headings[index])) return
      band.disconnect()
      headings = next
      signature = nextSignature
      headings.forEach((heading) => band.observe(heading))
      window.clearTimeout(holding.current)
      holding.current = 0
      if (auto) setFound(headings.map(tocEntry))
      update()
    }
    const mutations = new MutationObserver(scan)
    mutations.observe(content, { subtree: true, childList: true, characterData: true, attributeFilter: ["id"] })
    scan()

    const target = scroller ?? window
    // While a jump holds the highlight, every scroll event extends the hold.
    const onScroll = () => {
      if (holding.current) hold(holding)
    }
    target.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      band.disconnect()
      bottom.disconnect()
      mutations.disconnect()
      target.removeEventListener("scroll", onScroll)
      window.clearTimeout(holding.current)
    }
  }, [auto, ids])

  function jump(event: React.MouseEvent<HTMLAnchorElement>, target: string) {
    const heading = document.getElementById(target)
    if (!heading || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const scroller = scrollParent(heading)
    const distance = heading.getBoundingClientRect().top - scrollport(scroller).top - landing(heading, scroller)
    ;(scroller ?? window).scrollBy({ top: distance, behavior: reduce ? "instant" : "smooth" })
    hold(holding)
    setActive(target)
    if (window.location.hash !== `#${target}`) window.history.pushState(null, "", `#${target}`)
    // Like a native anchor, the next Tab continues from the section.
    if (!heading.hasAttribute("tabindex")) {
      heading.setAttribute("tabindex", "-1")
      heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true })
    }
    heading.focus({ preventScroll: true })
  }

  const closeMenu = () => menuRef.current?.close()

  return (
    <div
      data-slot="docs-shell"
      className={cn("relative bg-background text-foreground [--docs-header:3.5rem]", className)}
      {...props}
    >
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-50 -translate-y-16 rounded-lg bg-background px-4 py-2 text-sm font-medium shadow-md ring-1 ring-border transition-transform outline-none focus:translate-y-0 focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none"
      >
        Skip to content
      </a>

      {/* html gets scroll padding of the header's height plus 1.5rem, so anchor jumps, Skip to
          content and keyboard focus land below the header instead of under it. The header's own
          links and buttons sit inside that padding but never move, so focusing one must not scroll
          the page. Their scroll margins move the area the browser brings into view 5rem down, past
          the padding. A dialog or popover opened from search keeps its own. */}
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md [html:has(&)]:scroll-pt-20 [&_:is(a,button):not(dialog_*,[popover]_*)]:-scroll-mt-20 [&_:is(a,button):not(dialog_*,[popover]_*)]:scroll-mb-20">
        <div className="mx-auto flex h-(--docs-header) max-w-7xl items-center gap-2 px-4 sm:px-6">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label="Menu"
            aria-haspopup="dialog"
            aria-controls={`${id}menu`}
            onClick={() => {
              menuRef.current?.showModal()
              menuRef.current?.querySelector<HTMLElement>('[aria-current="page"]')?.focus()
            }}
            className={cn(
              "-ml-2 grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden",
              focusRing
            )}
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
              <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
            </svg>
          </button>
          <Brand brand={brand} />
          <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
            {search}
            {links.length ? (
              <nav aria-label="Site" className="hidden md:block">
                <ul className="flex items-center">
                  {links.map((link) => (
                    <li key={`${link.label}${link.href}`}>
                      <a
                        href={link.href}
                        className={cn(
                          "rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground",
                          focusRing
                        )}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </div>
        </div>
      </header>

      <dialog
        ref={menuRef}
        id={`${id}menu`}
        aria-label="Menu"
        onClose={() => menuButtonRef.current?.focus()}
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className={cn(
          "fixed inset-y-0 left-0 z-50 m-0 h-dvh max-h-none w-80 max-w-[calc(100%-3rem)] overflow-hidden border-0 border-r bg-background p-0 text-foreground shadow-xl backdrop:bg-black/40",
          "transition-[translate,display,overlay] transition-discrete duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] not-open:-translate-x-full starting:open:-translate-x-full motion-reduce:transition-none"
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-(--docs-header) shrink-0 items-center justify-between border-b px-4">
            <Brand brand={brand} onClick={closeMenu} />
            <button
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
              className={cn(
                "-mr-2 grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                focusRing
              )}
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
                <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-2 py-6">
            <SectionLinks nav={nav} current={current} onNavigate={closeMenu} />
            {links.length ? (
              <ul className="mx-3 mt-7 flex flex-col gap-0.5 border-t pt-5 text-sm">
                {links.map((link) => (
                  <li key={`${link.label}${link.href}`}>
                    <a
                      href={link.href}
                      onClick={closeMenu}
                      className={cn(
                        "-mx-3 block rounded-lg px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                        focusRing
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </dialog>

      <div
        className={cn(
          "mx-auto grid max-w-7xl px-4 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10",
          toc !== null && "xl:grid-cols-[15rem_minmax(0,1fr)_13rem]"
        )}
      >
        {/* Each sidebar keeps a focused link 2.5rem inside its edges. There the link sits below the
            page's scroll padding, so Tab and Shift+Tab through a long sidebar never move the page. */}
        <aside className="sticky top-(--docs-header) -ml-3 hidden max-h-[calc(100dvh-var(--docs-header))] scroll-py-10 self-start overflow-y-auto py-10 lg:block">
          <SectionLinks nav={nav} current={current} />
        </aside>

        <main id="main-content" tabIndex={-1} className="min-w-0 py-10 outline-none">
          <div className="mx-auto max-w-3xl">
            <div ref={contentRef} className={contentClass}>
              {children}
            </div>
            {prev || next ? (
              <nav aria-label="Previous and next" className="mt-16 grid gap-3 border-t pt-8 sm:grid-cols-2">
                {prev ? <PageCard link={prev} rel="prev" /> : null}
                {next ? <PageCard link={next} rel="next" /> : null}
              </nav>
            ) : null}
          </div>
        </main>

        {toc !== null ? (
          <aside className="sticky top-(--docs-header) hidden max-h-[calc(100dvh-var(--docs-header))] scroll-py-10 self-start overflow-y-auto py-10 xl:block">
            {entries.length ? (
              <nav aria-labelledby={`${id}toc`}>
                <p id={`${id}toc`} className="text-sm font-medium">
                  On this page
                </p>
                <ul className="mt-3 border-l text-sm">
                  {entries.map((entry) => {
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
                            "block rounded-sm py-1 pr-2 transition-colors",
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
              </nav>
            ) : null}
          </aside>
        ) : null}
      </div>

      <div ref={endRef} aria-hidden className="pointer-events-none absolute bottom-0 left-0 h-px w-px" />
    </div>
  )
}
