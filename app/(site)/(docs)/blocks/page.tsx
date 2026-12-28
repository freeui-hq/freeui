import type { Metadata } from "next"
import Link from "next/link"

import { BlockThumbnail } from "@/components/site/block-thumbnail"
import { LibraryTabs } from "@/components/site/library-tabs"
import { blockCategories, getEntries } from "@/registry/catalog"

export const metadata: Metadata = {
  title: "Blocks",
  description: "Whole page sections for React: hero, logos, features, testimonials, pricing, call to action and footer. Free.",
}

export default function BlocksPage() {
  const entries = getEntries("block").toSorted(
    (a, b) =>
      blockCategories.findIndex((c) => c.id === a.category) -
      blockCategories.findIndex((c) => c.id === b.category)
  )

  return (
    <div className="flex flex-col gap-14">
      <header className="flex max-w-2xl flex-col gap-3">
        <LibraryTabs current="/blocks" />
        <h1 className="font-display text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Blocks</h1>
        <p className="text-lg text-muted-foreground">
          Whole sections built from FreeUI components, designed to sit on the same page. Install one, replace
          the copy, ship.
        </p>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        {entries.map((entry) => (
          <Link
            key={entry.name}
            href={`/blocks/${entry.name}`}
            className="group flex flex-col overflow-hidden rounded-2xl border bg-card outline-none transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <div className="border-b">
              <BlockThumbnail name={entry.name} title={entry.title} />
            </div>
            <div className="flex flex-col gap-1 p-4">
              <span className="font-medium">{entry.title}</span>
              <span className="line-clamp-2 text-sm text-muted-foreground">{entry.description}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
