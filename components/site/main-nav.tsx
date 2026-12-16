"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

/** Templates come first and stand out: most people start from one. */
const links = [
  { href: "/templates", label: "Templates", featured: true },
  { href: "/components", label: "Components" },
  { href: "/motion", label: "Motion" },
  { href: "/icons", label: "Icons" },
  { href: "/blocks", label: "Blocks" },
  { href: "/themes", label: "Themes" },
  { href: "/scenes", label: "Scenes" },
  { href: "/docs", label: "Docs" },
]

export function MainNav({ className }: { className?: string }) {
  const pathname = usePathname()
  return (
    <nav className={cn("flex items-center gap-1 text-sm", className)}>
      {links.map((link) => {
        // The motion guide lives under /docs but belongs with Motion.
        const active =
          link.href === "/docs" && pathname.startsWith("/docs/motion")
            ? false
            : pathname === link.href ||
              pathname.startsWith(`${link.href}/`) ||
              (link.href === "/motion" && pathname.startsWith("/docs/motion"))
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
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
    </nav>
  )
}
