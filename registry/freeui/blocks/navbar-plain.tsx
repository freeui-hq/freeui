"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type NavLink = { label: string; href: string }

export interface NavbarPlainProps {
  brand?: NavLink
  /** A mark before the brand's name, about 20px square. */
  logo?: React.ReactNode
  links?: NavLink[]
  /** A quiet link before the main action. Pass null to hide it. */
  signIn?: NavLink | null
  /** The main action. Pass null to hide it. */
  cta?: NavLink | null
  /** Keep the bar at the top of the window as the page scrolls. */
  sticky?: boolean
}

const LINKS: NavLink[] = [
  { label: "Product", href: "#" },
  { label: "Customers", href: "#" },
  { label: "Pricing", href: "#" },
  { label: "Changelog", href: "#" },
  { label: "Docs", href: "#" },
]

const focusRing = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/**
 * A navigation bar that stays a bar: the name, a row of links and one action on a ruled line, with
 * a Menu button that opens the links as a list on small screens.
 */
export function NavbarPlain({
  brand = { label: "Kite", href: "#" },
  logo,
  links = LINKS,
  signIn = { label: "Sign in", href: "#" },
  cta = { label: "Start for free", href: "#" },
  sticky = false,
}: NavbarPlainProps) {
  const ref = React.useRef<HTMLElement>(null)
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const menuId = React.useId()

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

  return (
    <header
      ref={ref}
      data-slot="navbar-plain"
      className={cn(
        "border-b bg-background",
        // A bar that stays on screen gets html's scroll padding of its 64px height plus a gap, so
        // anchor jumps and keyboard focus land below it instead of under it.
        sticky && "sticky top-0 z-50 [html:has(&)]:scroll-pt-20"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-6">
        <a
          href={brand.href}
          className={cn("flex items-center gap-2 rounded-sm text-base font-semibold tracking-tight", focusRing)}
        >
          {logo ? (
            <span aria-hidden className="grid shrink-0 place-items-center [&_svg]:size-5">
              {logo}
            </span>
          ) : null}
          {brand.label}
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-6 text-sm">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className={cn("rounded-sm text-muted-foreground transition-colors hover:text-foreground", focusRing)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-4">
          {signIn ? (
            <a
              href={signIn.href}
              className={cn(
                "hidden rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline",
                focusRing
              )}
            >
              {signIn.label}
            </a>
          ) : null}
          {cta ? (
            <a
              href={cta.href}
              className={cn(
                "inline-flex h-9 items-center rounded-full bg-primary bg-linear-to-b from-white/15 to-transparent shadow-xs inset-shadow-2xs inset-shadow-white/20 dark:from-transparent dark:to-black/10 px-4 text-sm font-medium whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90",
                focusRing
              )}
            >
              {cta.label}
            </a>
          ) : null}
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
            className={cn("rounded-sm text-sm font-medium md:hidden", focusRing)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      <div id={menuId} hidden={!open} className="border-t md:hidden">
        <nav aria-label="Main" className="mx-auto max-w-6xl px-6 py-2">
          <ul className="flex flex-col divide-y">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex rounded-sm py-3 text-base", focusRing)}
                >
                  {link.label}
                </a>
              </li>
            ))}
            {signIn ? (
              <li className="sm:hidden">
                <a
                  href={signIn.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex rounded-sm py-3 text-base text-muted-foreground", focusRing)}
                >
                  {signIn.label}
                </a>
              </li>
            ) : null}
          </ul>
        </nav>
      </div>
    </header>
  )
}
