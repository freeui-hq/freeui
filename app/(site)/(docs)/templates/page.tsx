import type { Metadata } from "next"
import Link from "next/link"

import { BlockThumbnail } from "@/components/site/block-thumbnail"
import { getEntries } from "@/registry/catalog"

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Whole websites for React and Next.js, assembled from FreeUI blocks. One command installs every page and block. Free.",
}

export default function TemplatesPage() {
  const templates = getEntries("template")

  return (
    <div className="flex flex-col gap-14">
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Templates</h1>
        <p className="text-lg text-muted-foreground">
          Whole sites assembled from FreeUI blocks. One command writes the pages into your Next.js app and
          installs every block they use, so you start from a finished site and change the words.
        </p>
      </header>
      <div className="grid gap-6">
        {templates.map((entry) => (
          <Link
            key={entry.name}
            href={`/templates/${entry.name}`}
            className="group flex flex-col overflow-hidden rounded-2xl border bg-card outline-none transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <div className="border-b">
              <BlockThumbnail name={entry.name} title={entry.title} />
            </div>
            <div className="flex flex-col gap-1 p-5">
              <span className="font-medium">{entry.title}</span>
              <span className="text-sm text-muted-foreground">{entry.description}</span>
              <span className="mt-2 text-sm text-muted-foreground">
                {entry.pages?.length ?? 1} pages, built from {entry.uses?.length ?? 0} blocks
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
