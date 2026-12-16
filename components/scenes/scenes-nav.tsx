"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

const links = [
  { href: "/scenes", label: "Photo sets" },
  { href: "/scenes/hero-builder", label: "Hero Builder" },
]

export function ScenesNav() {
  const pathname = usePathname()
  return (
    <div className="border-b">
      <div className="mx-auto flex h-12 max-w-7xl items-center gap-6 px-4 text-sm sm:px-6">
        <Link href="/scenes" className="font-display font-semibold tracking-tight">
          Scenes
        </Link>
        <nav className="flex items-center gap-1">
          {links.map((link) => {
            const active = link.href === "/scenes" ? pathname === "/scenes" || /^\/scenes\/(?!hero-builder)/.test(pathname) : pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-1 transition-colors",
                  active ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
        <p className="ml-auto hidden text-muted-foreground md:block">Free under CC0 · works with any stack</p>
      </div>
    </div>
  )
}
