import type { Metadata } from "next"
import Link from "next/link"

import { ItemGrid } from "@/components/site/item-grid"
import { LibraryTabs } from "@/components/site/library-tabs"
import { getEntries } from "@/registry/catalog"

export const metadata: Metadata = {
  title: "Components",
  description: "Animated React components for buttons, cards, inputs, overlays, charts and AI. Free and MIT licensed.",
}

export default function ComponentsPage() {
  const entries = getEntries("component")

  return (
    <div className="flex flex-col gap-14">
      <header className="flex max-w-2xl flex-col gap-3">
        <LibraryTabs current="/components" />
        <h1 className="font-display text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Components</h1>
        <p className="text-lg text-muted-foreground">
          {entries.length} small, reusable pieces. Every preview is live: hover, click and copy them here,
          then install the source into your project. Scroll effects, moving text and backgrounds are in{" "}
          <Link
            href="/motion"
            className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Motion
          </Link>
          ; whole page sections built from them are in{" "}
          <Link
            href="/blocks"
            className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            Blocks
          </Link>
          .
        </p>
      </header>
      <ItemGrid kind="component" />
    </div>
  )
}
