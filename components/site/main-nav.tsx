"use client"

import { Aperture } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

/** The UI library. Blocks are reached through Components, so a block page lights Components. */
const library = [
  { href: "/components", label: "Components", also: ["/blocks"] },
  { href: "/motion", label: "Motion", also: ["/docs/motion"] },
  { href: "/templates", label: "Templates", featured: true },
  { href: "/icons", label: "Icons" },
  { href: "/themes", label: "Themes" },
]

function isActive(pathname: string, href: string, also: string[] = []) {
  return [href, ...also].some((base) => pathname === base || pathname.startsWith(`${base}/`))
}

const pill =
  "shrink-0 rounded-full px-3 py-1.5 font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

export function MainNav({ className }: { className?: string }) {
  const pathname = usePathname()
  const scenes = isActive(pathname, "/scenes")
  // The motion guide lives under /docs but belongs with Motion.
  const docs = isActive(pathname, "/docs") && !pathname.startsWith("/docs/motion")

  return (
    <nav className={cn("flex items-center gap-1 text-sm", className)}>
      {library.map((link) => {
        const active = isActive(pathname, link.href, link.also)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              pill,
              link.featured
                ? active
                  ? "bg-primary text-primary-foreground"
                  : "bg-primary/10 text-primary hover:bg-primary/15"
                : active
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
            )}
          >
            {link.label}
          </Link>
        )
      })}
      {/* Scenes stands apart from the library: photos and heroes for any stack, no UI library needed. */}
      <span aria-hidden className="mx-1.5 h-5 w-px shrink-0 bg-border" />
      <Link
        href="/scenes"
        aria-current={scenes ? "page" : undefined}
        title="Photos and heroes for any stack. No UI library needed."
        className={cn(
          pill,
          "inline-flex items-center gap-1.5 border border-dashed pl-2.5",
          scenes
            ? "border-foreground/40 bg-foreground text-background"
            : "border-foreground/40 text-foreground hover:border-foreground/70 hover:bg-muted"
        )}
      >
        <Aperture aria-hidden className="size-3.5" />
        Scenes
      </Link>
      <span aria-hidden className="mx-1.5 h-5 w-px shrink-0 bg-border" />
      <Link
        href="/docs"
        aria-current={docs ? "page" : undefined}
        className={cn(pill, docs ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}
      >
        Docs
      </Link>
    </nav>
  )
}
