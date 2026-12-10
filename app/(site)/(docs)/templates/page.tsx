import type { Metadata } from "next"
import Link from "next/link"

import { AppCard } from "@/components/site/app-card"
import { BlockThumbnail } from "@/components/site/block-thumbnail"
import { apps } from "@/registry/apps"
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
          Finished apps and sites made of FreeUI blocks. One command, and you start from something whole
          and change the words.
        </p>
      </header>

      <section aria-labelledby="apps" className="flex flex-col gap-5">
        <div className="flex max-w-2xl flex-col gap-1">
          <h2 id="apps" className="font-display scroll-mt-24 text-2xl font-semibold tracking-tight">
            Whole apps
          </h2>
          <p className="text-muted-foreground">
            Projects of their own, with data, tests and every screen. Start a new app from one.
          </p>
        </div>
        {apps.map((app) => (
          <AppCard key={app.name} app={app} />
        ))}
      </section>

      <section aria-labelledby="sites" className="grid gap-6">
        <div className="flex max-w-2xl flex-col gap-1">
          <h2 id="sites" className="font-display scroll-mt-24 text-2xl font-semibold tracking-tight">
            Sites and pages
          </h2>
          <p className="text-muted-foreground">Written into the app you have, with every block they use.</p>
        </div>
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
      </section>
    </div>
  )
}
