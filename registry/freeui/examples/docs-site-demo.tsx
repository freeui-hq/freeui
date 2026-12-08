"use client"

import * as React from "react"

import { DocsShell } from "@/registry/freeui/blocks/docs-shell"
import Authentication from "@/registry/freeui/templates/docs-site/authentication"
import Introduction from "@/registry/freeui/templates/docs-site/page"
import Quickstart from "@/registry/freeui/templates/docs-site/quickstart"
import Webhooks from "@/registry/freeui/templates/docs-site/webhooks"
import { CommandPalette, CommandPaletteTrigger } from "@/registry/freeui/ui/command-palette"

// The template's pages, shown in one frame. In an app, the layout reads the URL instead.
const PAGES = [
  { label: "Introduction", href: "/docs", group: "Getting started", Page: Introduction },
  { label: "Quickstart", href: "/docs/quickstart", group: "Getting started", Page: Quickstart },
  { label: "Authentication", href: "/docs/authentication", group: "Using the API", Page: Authentication },
  { label: "Webhooks", href: "/docs/webhooks", group: "Using the API", Page: Webhooks },
]

const NAV = ["Getting started", "Using the API"].map((title) => ({
  title,
  links: PAGES.filter((page) => page.group === title).map(({ label, href }) => ({ label, href })),
}))

export default function DocsSiteDemo() {
  const [path, setPath] = React.useState("/docs/quickstart")
  const index = Math.max(0, PAGES.findIndex((page) => page.href === path))
  const { Page } = PAGES[index]!

  function open(href: string) {
    setPath(href.split("#")[0]!)
    window.scrollTo(0, 0)
  }

  return (
    <DocsShell
      brand={{ label: "Kite docs", href: "/docs" }}
      nav={NAV}
      current={PAGES[index]!.href}
      links={[{ label: "Changelog", href: "#" }]}
      search={
        <CommandPalette
          items={PAGES.map(({ label, href, group }) => ({ label, href, group }))}
          onNavigate={open}
          placeholder="Search the docs"
        >
          <CommandPaletteTrigger label="Search docs" />
        </CommandPalette>
      }
      prev={index > 0 ? PAGES[index - 1]! : null}
      next={index < PAGES.length - 1 ? PAGES[index + 1]! : null}
      // Links between docs pages switch the page here, instead of leaving the preview.
      onClickCapture={(event) => {
        const href = (event.target as Element).closest("a")?.getAttribute("href")
        if (!href?.startsWith("/docs") || (event.target as Element).closest("[role='option']")) return
        event.preventDefault()
        open(href)
      }}
    >
      <Page />
    </DocsShell>
  )
}
