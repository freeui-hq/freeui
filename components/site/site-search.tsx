"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Box, FileText, LayoutPanelTop, LayoutTemplate, Shapes, Sparkles } from "lucide-react"

import type { SearchEntry } from "@/components/site/search-index"
import { CommandPalette, CommandPaletteTrigger } from "@/registry/freeui/ui/command-palette"

const icons = { Pages: FileText, Templates: LayoutTemplate, Components: Box, Motion: Sparkles, Icons: Shapes, Blocks: LayoutPanelTop }

/** The site's ⌘K search: FreeUI's own Command Palette, so the site runs what people install. */
export function SiteSearch({ entries }: { entries: SearchEntry[] }) {
  const router = useRouter()
  const items = React.useMemo(
    () =>
      entries.map((entry) => {
        const Icon = icons[entry.group]
        return {
          label: entry.title,
          href: entry.href,
          group: entry.group,
          description: entry.description,
          keywords: entry.keywords,
          icon: <Icon />,
        }
      }),
    [entries]
  )

  return (
    <CommandPalette
      items={items}
      onNavigate={(href) => router.push(href)}
      aria-label="Search FreeUI"
      placeholder="Search components, blocks and templates"
      emptyMessage="Nothing matches. Try a kind of thing, like “button” or “pricing”."
    >
      <CommandPaletteTrigger
        label="Search FreeUI"
        className="mr-1 max-lg:size-9 max-lg:justify-center max-lg:border-0 max-lg:bg-transparent max-lg:px-0 max-lg:shadow-none lg:w-32 xl:w-56 max-xl:[&>kbd]:hidden max-lg:[&>span]:sr-only"
      />
    </CommandPalette>
  )
}
