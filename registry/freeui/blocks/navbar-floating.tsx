"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { ShineButton } from "@/registry/freeui/ui/shine-button"

type NavLink = { label: string; href: string }

export interface NavbarFloatingProps {
  brand?: NavLink
  links?: NavLink[]
  /** A quiet link before the main action. Pass null to hide it. */
  signIn?: NavLink | null
  /** The main action, a plain button. */
  cta?: NavLink
  /** Pixels scrolled before the bar tucks into a floating pill. */
  threshold?: number
  /** Makes the main action a Shine Button, with a band of light across it on hover. Off unless it is the site's one shine. */
  shine?: boolean
}

const LINKS: NavLink[] = [
  { label: "Product", href: "#" },
  { label: "Customers", href: "#" },
  { label: "Pricing", href: "#" },
  { label: "Changelog", href: "#" },
  { label: "Docs", href: "#" },
]

const EASE = [0.22, 1, 0.36, 1] as const

/** The nearest ancestor that scrolls, so the bar also works inside a scrolling panel. */
function getScrollParent(node: HTMLElement | null): HTMLElement | Window {
  let element = node?.parentElement ?? null
  while (element && element !== document.body) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(element).overflowY)) return element
    element = element.parentElement
  }
  return window
}

/**
 * A full-width navigation bar that tucks into a floating pill once the page scrolls,
 * with a menu panel on small screens.
 */
export function NavbarFloating({
  brand = { label: "Kite", href: "#" },
  links = LINKS,
  signIn = { label: "Sign in", href: "#" },
  cta = { label: "Start for free", href: "#" },
  threshold = 24,
  shine = false,
}: NavbarFloatingProps) {
  const ref = React.useRef<HTMLElement>(null)
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const [scrolled, setScrolled] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const reduce = useReducedMotion()
  const menuId = React.useId()

  React.useEffect(() => {
    const target = getScrollParent(ref.current)
    const read = () => {
      const offset = target instanceof Window ? target.scrollY : target.scrollTop
      setScrolled(offset > threshold)
    }
    read()
    target.addEventListener("scroll", read, { passive: true })
    return () => target.removeEventListener("scroll", read)
  }, [threshold])

  // The menu closes on Escape, on a click or focus outside the bar, and when the screen grows past it.
  // Left open, it would cover the page that Tab moves on to.
  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      toggleRef.current?.focus()
    }
    const onOutside = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const wide = window.matchMedia("(min-width: 768px)")
    const onWide = () => wide.matches && setOpen(false)
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onOutside)
    document.addEventListener("focusin", onOutside)
    wide.addEventListener("change", onWide)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onOutside)
      document.removeEventListener("focusin", onOutside)
      wide.removeEventListener("change", onWide)
    }
  }, [open])

  const floating = scrolled || open

  return (
    // html gets scroll padding of the bar's 68px height plus a gap, so anchor jumps and keyboard
    // focus land below the bar instead of under it.
    <header
      ref={ref}
      data-slot="navbar-floating"
      data-floating={floating}
      className="sticky top-0 z-50 px-3 pt-3 sm:px-4 [html:has(&)]:scroll-pt-20"
    >
      {/* The bar's links and buttons sit inside that padding but never move, so focusing one must
          not scroll the page. Their scroll margins move the area the browser brings into view
          5rem down, past the padding. */}
      <div
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-full border border-transparent pr-2 pl-4 sm:pl-5",
          "[&_:is(a,button)]:-scroll-mt-20 [&_:is(a,button)]:scroll-mb-20",
          "transition-[max-width,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          floating && "max-w-3xl border-border bg-background/80 shadow-lg shadow-black/5 backdrop-blur-md"
        )}
      >
        <a
          href={brand.href}
          className="flex items-center gap-2 rounded-full text-base font-semibold tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-primary">
            <path d="M12 2 21 11 12 22 3 11 12 2Z" />
          </svg>
          {brand.label}
        </a>

        <nav aria-label="Main" className="mx-auto hidden md:block">
          <ul className="flex items-center gap-0.5">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          {signIn ? (
            <a
              href={signIn.href}
              className="hidden rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:inline-flex"
            >
              {signIn.label}
            </a>
          ) : null}
          {shine ? (
            <ShineButton asChild className="h-9 px-4">
              <a href={cta.href}>{cta.label}</a>
            </ShineButton>
          ) : (
            <a
              href={cta.href}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-4 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {cta.label}
            </a>
          )}
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className="relative grid size-9 place-items-center rounded-full text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 md:hidden"
          >
            {/* Two bars that cross into an X. */}
            <span
              aria-hidden
              className={cn(
                "absolute h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                open ? "rotate-45" : "-translate-y-[3px]"
              )}
            />
            <span
              aria-hidden
              className={cn(
                "absolute h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                open ? "-rotate-45" : "translate-y-[3px]"
              )}
            />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: reduce ? 0.15 : 0.3, ease: EASE }}
            className="mx-auto mt-2 max-w-3xl origin-top rounded-2xl border bg-background p-2 shadow-lg shadow-black/5 md:hidden"
          >
            <nav aria-label="Main">
              <ul className="flex flex-col">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="flex rounded-xl px-3 py-2.5 text-base transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            {signIn ? (
              <div className="sm:hidden">
                <div aria-hidden className="mx-3 my-1 border-t" />
                <a
                  href={signIn.href}
                  onClick={() => setOpen(false)}
                  className="flex rounded-xl px-3 py-2.5 text-base text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {signIn.label}
                </a>
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
