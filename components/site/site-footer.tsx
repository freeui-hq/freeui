import Link from "next/link"

import { LogoMark } from "@/components/site/logo"
import { siteConfig } from "@/config/site"

const columns = [
  {
    title: "Library",
    links: [
      { href: "/components", label: "Components" },
      { href: "/blocks", label: "Blocks" },
      { href: "/docs", label: "Getting started" },
    ],
  },
  {
    title: "For AI agents",
    links: [
      { href: "/docs#ai", label: "Use with AI" },
      { href: "/llms.txt", label: "llms.txt" },
      { href: "/r/registry.json", label: "registry.json" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: siteConfig.github, label: "GitHub" },
      { href: `${siteConfig.github}/blob/main/CONTRIBUTING.md`, label: "Contributing" },
      { href: `${siteConfig.github}/blob/main/LICENSE`, label: "MIT License" },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-3">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
            <LogoMark />
            {siteConfig.name}
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            Free, open-source UI for the web. Made by its contributors, paid for by no one.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title} className="flex flex-col gap-3 text-sm">
            <p className="font-medium">{column.title}</p>
            <ul className="flex flex-col gap-2">
              {column.links.map((link) => {
                const className = "text-muted-foreground transition-colors hover:text-foreground"
                // Files (llms.txt, registry.json) and external URLs are not pages the router can prefetch.
                const isPage = link.href.startsWith("/") && !/\.\w+$/.test(link.href.split("#")[0]!)
                return (
                  <li key={link.href}>
                    {isPage ? (
                      <Link href={link.href} className={className}>
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className={className}>
                        {link.label}
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  )
}
