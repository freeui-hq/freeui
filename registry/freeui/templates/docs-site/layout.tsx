"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import { DocsShell, type DocsNavSection } from "@/registry/freeui/blocks/docs-shell"
import { CommandPalette, CommandPaletteTrigger, type CommandPaletteItem } from "@/registry/freeui/ui/command-palette"

const NAV: DocsNavSection[] = [
  {
    title: "Getting started",
    links: [
      { label: "Introduction", href: "/docs" },
      { label: "Quickstart", href: "/docs/quickstart" },
    ],
  },
  {
    title: "Using the API",
    links: [
      { label: "Authentication", href: "/docs/authentication" },
      { label: "Webhooks", href: "/docs/webhooks" },
    ],
  },
]

const PAGES = NAV.flatMap((section) => section.links)

// Every page, plus the sections people search for most.
const SEARCH: CommandPaletteItem[] = [
  ...NAV.flatMap((section) => section.links.map((link) => ({ ...link, group: section.title }))),
  { label: "Create a launch", href: "/docs/quickstart#create-a-launch", group: "Sections", keywords: "post curl first request" },
  { label: "Scopes", href: "/docs/authentication#scopes", group: "Sections", keywords: "permissions api key" },
  { label: "Rotating keys", href: "/docs/authentication#rotating-keys", group: "Sections", keywords: "revoke secret" },
  { label: "Verifying signatures", href: "/docs/webhooks#verifying-signatures", group: "Sections", keywords: "hmac security" },
]

/**
 * The frame for every page under /docs: one Docs Shell with the sections, search, and previous and
 * next links worked out from the navigation. Add a page by adding its file and a link to NAV.
 */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const index = PAGES.findIndex((page) => page.href === pathname)

  return (
    <DocsShell
      brand={{ label: "Kite docs", href: "/docs" }}
      nav={NAV}
      current={pathname}
      links={[
        { label: "Changelog", href: "/changelog" },
        { label: "Kite", href: "/" },
      ]}
      search={
        <CommandPalette items={SEARCH} onNavigate={(href) => router.push(href)} placeholder="Search the docs">
          <CommandPaletteTrigger label="Search docs" />
        </CommandPalette>
      }
      prev={index > 0 ? PAGES[index - 1] : null}
      next={index >= 0 && index < PAGES.length - 1 ? PAGES[index + 1] : null}
      // The shell's links, and the links in the pages, are plain anchors. Send plain clicks on pages of
      // this site through the router, so the shell stays in place between pages. Search results route
      // themselves.
      onClickCapture={(event) => {
        const link = (event.target as Element).closest("a")
        const href = link?.getAttribute("href")
        if (!link || !href?.startsWith("/") || link.target || link.getAttribute("role") === "option") return
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        router.push(href)
      }}
    >
      {children}
    </DocsShell>
  )
}
